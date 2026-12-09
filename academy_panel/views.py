import hashlib
import hmac
import secrets
import time
from django.conf import settings
from django.contrib import messages
from django.contrib.auth import authenticate, get_user_model, login, logout, update_session_auth_hash
from django.contrib.auth.forms import PasswordChangeForm
from django.core.cache import cache
from django.db.models import Count, Q
from django.shortcuts import render, redirect, get_object_or_404
from django.templatetags.static import static
from django.utils import timezone
from django.utils.http import url_has_allowed_host_and_scheme
from django.views.decorators.http import require_POST

from .decorators import admin_panel_required
from .forms import (
    StaffLoginForm,
    AdminOTPForm,
    CourseForm,
    InstructorForm,
    ClassSessionForm,
    AgeCategoryForm,
    GalleryItemForm,
    AchievementForm,
    AcademyInfoForm,
    WebsiteAppearanceForm,
    BannerForm,
    ApplicationStatusForm,
    ApplicationNoteForm,
    UpcomingEventForm,
    TestimonialForm,
    MerchandiseItemForm,
    AcademyBranchForm,
    TeamPhotoForm,
)
from core.models import (
    SiteSettings,
    Banner,
    GeneralEnquiry,
    UpcomingEvent,
    Testimonial,
    MerchandiseItem,
    AcademyBranch,
)
from core.notifications import send_admin_otp_email, send_login_alert_email
from courses.models import Course, Instructor, AgeCategory
from timetable.models import ClassSession
from admissions.models import AdmissionApplication
from gallery.models import GalleryCategory, GalleryItem
from achievements.models import Achievement


def _client_ip(request):
    return (
        request.META.get('HTTP_X_FORWARDED_FOR', '').split(',')[0].strip()
        or request.META.get('REMOTE_ADDR', 'unknown')
    )


def _issue_admin_otp(request, user, next_url):
    otp_code = f'{secrets.randbelow(1_000_000):06d}'
    cache.set(
        f'admin_otp:{user.pk}',
        {'otp': otp_code, 'attempts': 0, 'next': next_url, 'issued_at': time.time()},
        timeout=300,
    )
    request.session['pending_admin_otp_uid'] = user.pk
    send_admin_otp_email(otp_code, user.username, _client_ip(request))


def staff_login_view(request):
    """Branded Greentrack Martial Arts single-admin sign-in page (Step 1: password + email OTP)."""
    if request.user.is_authenticated and (request.user.is_staff or request.user.is_superuser):
        return redirect('academy_panel:overview')

    if request.method == 'POST':
        client_ip = _client_ip(request)
        rate_key = f'academy_login_fail:{client_ip}'
        submitted_username = (request.POST.get('username') or '').strip().lower()
        user_hash = hashlib.sha256(submitted_username.encode('utf-8')).hexdigest() if submitted_username else ''
        user_rate_key = f'academy_login_user_fail:{user_hash}' if user_hash else ''
        if (cache.get(rate_key) or 0) >= 8 or (user_rate_key and (cache.get(user_rate_key) or 0) >= 8):
            messages.error(request, 'Too many failed sign-in attempts. Please wait 5 minutes and try again.')
            return render(request, 'dashboard/login.html', {'form': StaffLoginForm(request.POST)}, status=429)

        form = StaffLoginForm(request.POST)
        if form.is_valid():
            user = authenticate(
                request,
                username=form.cleaned_data['username'],
                password=form.cleaned_data['password'],
            )
            if user is not None and user.is_active and (user.is_staff or user.is_superuser):
                cache.delete(rate_key)
                if user_rate_key:
                    cache.delete(user_rate_key)
                raw_next = request.GET.get('next', '')
                next_url = raw_next if url_has_allowed_host_and_scheme(
                    raw_next, allowed_hosts={request.get_host()}, require_https=request.is_secure()
                ) else 'academy_panel:overview'
                if not getattr(settings, 'ADMIN_OTP_ENABLED', True):
                    login(request, user)
                    send_login_alert_email(
                        user.username,
                        _client_ip(request),
                        request.META.get('HTTP_USER_AGENT', ''),
                    )
                    return redirect(next_url)
                try:
                    _issue_admin_otp(request, user, next_url)
                except Exception:
                    messages.error(request, 'Unable to send OTP email right now (SMTP blocked or unreachable).')
                    return render(request, 'dashboard/login.html', {'form': form}, status=503)
                return redirect('academy_panel:verify_otp')
            cache.set(rate_key, (cache.get(rate_key) or 0) + 1, 300)
            if user_rate_key:
                cache.set(user_rate_key, (cache.get(user_rate_key) or 0) + 1, 300)
            messages.error(request, 'Invalid admin username or password.')
    else:
        form = StaffLoginForm()

    return render(request, 'dashboard/login.html', {'form': form})


def staff_verify_otp_view(request):
    """Step 2 of Admin Sign-In: verify 6-digit email OTP and send login alert."""
    if request.user.is_authenticated and (request.user.is_staff or request.user.is_superuser):
        return redirect('academy_panel:overview')

    uid = request.session.get('pending_admin_otp_uid')
    if not uid:
        messages.error(request, 'Please sign in with your admin username and password first.')
        return redirect('academy_panel:login')

    User = get_user_model()
    user = User.objects.filter(pk=uid, is_active=True).first()
    if user is None or (not user.is_staff and not user.is_superuser):
        request.session.pop('pending_admin_otp_uid', None)
        return redirect('academy_panel:login')

    cache_key = f'admin_otp:{user.pk}'
    otp_state = cache.get(cache_key)
    resend_remaining = (
        max(0, int(60 - (time.time() - otp_state.get('issued_at', 0))))
        if otp_state
        else 0
    )
    alert_email = getattr(settings, 'ADMIN_ALERT_EMAIL', 'greentrackmartialartsacademy@gmail.com')
    local_part, _, domain = alert_email.partition('@')
    masked_email = f'{local_part[:2]}***@{domain}' if domain else alert_email

    if request.method == 'POST':
        if request.POST.get('action') == 'resend':
            if resend_remaining > 0:
                messages.error(request, f'Please wait {resend_remaining}s before requesting another OTP.')
                return redirect('academy_panel:verify_otp')
            next_url = (otp_state or {}).get('next', 'academy_panel:overview')
            try:
                _issue_admin_otp(request, user, next_url)
                messages.success(request, f'A new 6-digit OTP has been sent to {masked_email}.')
            except Exception:
                messages.error(request, 'Unable to resend OTP email right now. Please check SMTP configuration.')
            return redirect('academy_panel:verify_otp')

        form = AdminOTPForm(request.POST)
        if not otp_state:
            messages.error(request, 'Your OTP has expired. Click Resend OTP or sign in again.')
        elif form.is_valid():
            submitted = form.cleaned_data['otp'].strip()
            if hmac.compare_digest(submitted, otp_state['otp']):
                cache.delete(cache_key)
                request.session.pop('pending_admin_otp_uid', None)
                login(request, user)
                send_login_alert_email(
                    user.username,
                    _client_ip(request),
                    request.META.get('HTTP_USER_AGENT', ''),
                )
                return redirect(otp_state.get('next', 'academy_panel:overview'))

            attempts = otp_state['attempts'] + 1
            if attempts >= 5:
                cache.delete(cache_key)
                request.session.pop('pending_admin_otp_uid', None)
                messages.error(request, 'Too many invalid OTP attempts. Please sign in again.')
                return redirect('academy_panel:login')

            otp_state['attempts'] = attempts
            cache.set(cache_key, otp_state, timeout=300)
            messages.error(request, f'Invalid OTP code. {5 - attempts} attempt(s) remaining.')
    else:
        form = AdminOTPForm()

    return render(request, 'dashboard/verify_otp.html', {
        'form': form,
        'masked_email': masked_email,
        'resend_remaining': resend_remaining,
    })


@require_POST
def staff_logout_view(request):
    """Sign out of the Academy Admin Panel."""
    logout(request)
    messages.success(request, 'You have been signed out safely.')
    return redirect('academy_panel:login')


@admin_panel_required
def overview_view(request):
    """Unified Academy Admin overview with summary cards, quick actions & recent applications."""
    hour = timezone.localtime().hour
    greeting = 'Good morning' if hour < 12 else ('Good afternoon' if hour < 17 else 'Good evening')

    new_apps_count = AdmissionApplication.objects.filter(status='New').count()
    followup_apps_count = AdmissionApplication.objects.filter(
        status__in=['New', 'Contacted', 'Trial Scheduled']
    ).count()
    active_courses_count = Course.objects.filter(is_active=True).count()
    active_sessions_count = ClassSession.objects.filter(is_active=True, course__is_active=True).count()
    new_enquiries_count = GeneralEnquiry.objects.filter(status='New').count()
    gallery_count = GalleryItem.objects.filter(is_published=True).count()
    recent_applications = AdmissionApplication.objects.select_related('course')[:8]

    return render(request, 'dashboard/overview.html', {
        'greeting': greeting,
        'new_apps_count': new_apps_count,
        'followup_apps_count': followup_apps_count,
        'active_courses_count': active_courses_count,
        'active_sessions_count': active_sessions_count,
        'new_enquiries_count': new_enquiries_count,
        'gallery_count': gallery_count,
        'recent_applications': recent_applications,
        'active_nav': 'overview',
    })


@admin_panel_required
def application_list_view(request):
    """Filterable list of admission applications."""
    status_filter = request.GET.get('status', '').strip()
    search_q = request.GET.get('q', '').strip()

    apps = AdmissionApplication.objects.select_related('course').annotate(notes_count=Count('notes'))
    if status_filter:
        apps = apps.filter(status=status_filter)
    if search_q:
        apps = apps.filter(
            Q(student_name__icontains=search_q)
            | Q(guardian_name__icontains=search_q)
            | Q(reference__icontains=search_q)
            | Q(phone__icontains=search_q)
        )

    return render(request, 'dashboard/applications/list.html', {
        'applications': apps,
        'status_choices': [s[0] for s in AdmissionApplication.STATUS_CHOICES],
        'selected_status': status_filter,
        'search_q': search_q,
        'active_nav': 'applications',
    })


@admin_panel_required
def application_detail_view(request, pk):
    """Review applicant details, update status, and record internal follow-up notes."""
    application = get_object_or_404(AdmissionApplication.objects.select_related('course'), pk=pk)

    status_form = ApplicationStatusForm(instance=application)
    note_form = ApplicationNoteForm()

    if request.method == 'POST':
        action = request.POST.get('action')
        if action == 'update_status':
            status_form = ApplicationStatusForm(request.POST, instance=application)
            if status_form.is_valid():
                status_form.save()
                messages.success(request, f'Application {application.reference} status updated to {application.status}.')
                return redirect('academy_panel:application_detail', pk=application.pk)
        elif action == 'add_note':
            note_form = ApplicationNoteForm(request.POST)
            if note_form.is_valid():
                note_obj = note_form.save(commit=False)
                note_obj.application = application
                note_obj.author = request.user
                note_obj.save()
                messages.success(request, 'Internal follow-up note saved.')
                return redirect('academy_panel:application_detail', pk=application.pk)
        elif action == 'delete_application':
            ref = application.reference
            application.delete()
            messages.success(request, f'Application {ref} removed.')
            return redirect('academy_panel:applications')

    return render(request, 'dashboard/applications/detail.html', {
        'application': application,
        'status_form': status_form,
        'note_form': note_form,
        'notes': application.notes.select_related('author'),
        'active_nav': 'applications',
    })


@admin_panel_required
def general_enquiries_view(request):
    """View, update, or remove general contact form enquiries."""
    if request.method == 'POST':
        enq_id = request.POST.get('enquiry_id')
        enq = get_object_or_404(GeneralEnquiry, pk=enq_id)
        if request.POST.get('action') == 'delete_enquiry':
            enq.delete()
            messages.success(request, 'Enquiry deleted.')
            return redirect('academy_panel:enquiries')

        new_status = request.POST.get('status')
        if new_status in dict(GeneralEnquiry.STATUS_CHOICES):
            enq.status = new_status
            enq.staff_notes = request.POST.get('staff_notes', enq.staff_notes)
            enq.save()
            messages.success(request, f'Enquiry from {enq.name} updated.')
        return redirect('academy_panel:enquiries')

    enquiries = GeneralEnquiry.objects.all()
    return render(request, 'dashboard/content/enquiries.html', {
        'enquiries': enquiries,
        'status_choices': [s[0] for s in GeneralEnquiry.STATUS_CHOICES],
        'active_nav': 'enquiries',
    })


@admin_panel_required
def content_hub_view(request):
    """Unified editing hub showing all website sections in one place."""
    return render(request, 'dashboard/content/hub.html', {
        'courses_count': Course.objects.count(),
        'sessions_count': ClassSession.objects.count(),
        'instructors_count': Instructor.objects.count(),
        'gallery_count': GalleryItem.objects.count(),
        'achievements_count': Achievement.objects.count(),
        'banners_count': Banner.objects.count(),
        'testimonials_count': Testimonial.objects.count(),
        'merchandise_count': MerchandiseItem.objects.count(),
        'branches_count': AcademyBranch.objects.count(),
        'active_nav': 'content',
    })


@admin_panel_required
def manage_courses_view(request):
    """Create, edit, archive/publish, or delete courses."""
    edit_id = request.GET.get('edit')
    instance = get_object_or_404(Course, pk=edit_id) if edit_id and edit_id.isdigit() else None

    if request.method == 'POST':
        if request.POST.get('toggle_id'):
            course = get_object_or_404(Course, pk=request.POST.get('toggle_id'))
            course.is_active = not course.is_active
            course.save()
            messages.success(request, f'{course.name} marked as {"Active" if course.is_active else "Archived"}.')
            return redirect('academy_panel:manage_courses')

        if request.POST.get('delete_id'):
            course = get_object_or_404(Course, pk=request.POST.get('delete_id'))
            name = course.name
            try:
                course.delete()
                messages.success(request, f'Course "{name}" deleted.')
            except Exception:
                course.is_active = False
                course.save()
                messages.warning(request, f'Course "{name}" has linked applications and was archived instead.')
            return redirect('academy_panel:manage_courses')

        post_id = request.POST.get('course_id')
        inst = get_object_or_404(Course, pk=post_id) if post_id else None
        form = CourseForm(request.POST, request.FILES, instance=inst)
        if form.is_valid():
            saved = form.save()
            messages.success(request, f'Course "{saved.name}" saved successfully.')
            return redirect('academy_panel:manage_courses')
    else:
        form = CourseForm(instance=instance)

    courses = Course.objects.select_related('instructor', 'age_category').all()
    return render(request, 'dashboard/content/courses.html', {
        'courses': courses,
        'form': form,
        'editing': instance,
        'active_nav': 'courses',
    })


@admin_panel_required
def manage_instructors_view(request):
    """Add, edit, toggle visibility, or delete instructors."""
    edit_id = request.GET.get('edit')
    instance = get_object_or_404(Instructor, pk=edit_id) if edit_id and edit_id.isdigit() else None

    if request.method == 'POST':
        if request.POST.get('toggle_id'):
            inst_obj = get_object_or_404(Instructor, pk=request.POST.get('toggle_id'))
            inst_obj.is_active = not inst_obj.is_active
            inst_obj.save()
            messages.success(request, f'{inst_obj.name} visibility updated.')
            return redirect('academy_panel:manage_instructors')

        if request.POST.get('delete_id'):
            inst_obj = get_object_or_404(Instructor, pk=request.POST.get('delete_id'))
            name = inst_obj.name
            inst_obj.delete()
            messages.success(request, f'Instructor "{name}" removed.')
            return redirect('academy_panel:manage_instructors')

        post_id = request.POST.get('instructor_id')
        target = get_object_or_404(Instructor, pk=post_id) if post_id else None
        form = InstructorForm(request.POST, request.FILES, instance=target)
        if form.is_valid():
            saved = form.save()
            messages.success(request, f'Instructor "{saved.name}" saved successfully.')
            return redirect('academy_panel:manage_instructors')
    else:
        form = InstructorForm(instance=instance)

    return render(request, 'dashboard/content/instructors.html', {
        'instructors': Instructor.objects.all(),
        'form': form,
        'editing': instance,
        'active_nav': 'instructors',
    })


@admin_panel_required
def manage_timetable_view(request):
    """Manage weekly class sessions and age categories."""
    edit_id = request.GET.get('edit')
    instance = get_object_or_404(ClassSession, pk=edit_id) if edit_id and edit_id.isdigit() else None

    if request.method == 'POST':
        action = request.POST.get('action')
        if action == 'toggle_session':
            sess = get_object_or_404(ClassSession, pk=request.POST.get('session_id'))
            sess.is_active = not sess.is_active
            sess.save()
            messages.success(request, 'Class session status updated.')
            return redirect('academy_panel:manage_timetable')
        elif action == 'delete_session':
            sess = get_object_or_404(ClassSession, pk=request.POST.get('session_id'))
            sess.delete()
            messages.success(request, 'Class session removed.')
            return redirect('academy_panel:manage_timetable')
        elif action == 'save_age_category':
            age_form = AgeCategoryForm(request.POST)
            if age_form.is_valid():
                age_form.save()
                messages.success(request, 'Age category added.')
                return redirect('academy_panel:manage_timetable')
            form = ClassSessionForm(instance=instance)
        elif action == 'delete_age_category':
            cat = get_object_or_404(AgeCategory, pk=request.POST.get('age_id'))
            cat.delete()
            messages.success(request, 'Age category removed.')
            return redirect('academy_panel:manage_timetable')
        else:
            post_id = request.POST.get('session_id')
            target = get_object_or_404(ClassSession, pk=post_id) if post_id else None
            form = ClassSessionForm(request.POST, instance=target)
            if form.is_valid():
                form.save()
                messages.success(request, 'Class session saved to timetable.')
                return redirect('academy_panel:manage_timetable')
            age_form = AgeCategoryForm()
    else:
        form = ClassSessionForm(instance=instance)
        age_form = AgeCategoryForm()

    sort_options = {
        'course': ('course__name', 'weekday', 'start_time'),
        'day': ('weekday', 'start_time'),
        'coach': ('instructor__name', 'weekday', 'start_time'),
        'status': ('is_active', 'weekday', 'start_time'),
    }
    sort_by = request.GET.get('sort', 'day')
    if sort_by not in sort_options:
        sort_by = 'day'
    sort_dir = request.GET.get('dir', 'asc')
    if sort_dir not in ('asc', 'desc'):
        sort_dir = 'asc'

    order_fields = list(sort_options[sort_by])
    if sort_dir == 'desc':
        order_fields = [f'-{field}' for field in order_fields]

    sessions = (
        ClassSession.objects
        .select_related('course', 'instructor', 'age_category')
        .order_by(*order_fields)
    )

    return render(request, 'dashboard/content/timetable.html', {
        'sessions': sessions,
        'age_categories': AgeCategory.objects.all(),
        'form': form,
        'age_form': age_form,
        'editing': instance,
        'active_nav': 'timetable',
        'sort_by': sort_by,
        'sort_dir': sort_dir,
    })


@admin_panel_required
def manage_gallery_view(request):
    """Upload, edit, preview, publish/unpublish, and delete gallery items."""
    edit_id = request.GET.get('edit')
    instance = get_object_or_404(GalleryItem, pk=edit_id) if edit_id and edit_id.isdigit() else None

    if request.method == 'POST':
        action = request.POST.get('action')
        if action == 'toggle_publish':
            item = get_object_or_404(GalleryItem, pk=request.POST.get('item_id'))
            item.is_published = not item.is_published
            item.save()
            messages.success(
                request,
                f'"{item.title}" is now {"Published" if item.is_published else "Draft / Unpublished"}.',
            )
            return redirect('academy_panel:manage_gallery')
        elif action == 'delete_item':
            item = get_object_or_404(GalleryItem, pk=request.POST.get('item_id'))
            item.delete()
            messages.success(request, 'Gallery item removed.')
            return redirect('academy_panel:manage_gallery')
        else:
            post_id = request.POST.get('item_id')
            target = get_object_or_404(GalleryItem, pk=post_id) if post_id else None
            form = GalleryItemForm(request.POST, request.FILES, instance=target)
            if form.is_valid():
                saved = form.save()
                messages.success(request, f'Gallery item "{saved.title}" saved.')
                return redirect('academy_panel:manage_gallery')
    else:
        form = GalleryItemForm(instance=instance)

    return render(request, 'dashboard/content/gallery.html', {
        'items': GalleryItem.objects.select_related('category').all(),
        'categories': GalleryCategory.objects.all(),
        'form': form,
        'editing': instance,
        'active_nav': 'gallery',
    })


@admin_panel_required
def manage_achievements_view(request):
    """Add, edit, publish/unpublish, or delete awards & certificates."""
    edit_id = request.GET.get('edit')
    instance = get_object_or_404(Achievement, pk=edit_id) if edit_id and edit_id.isdigit() else None

    if request.method == 'POST':
        if request.POST.get('toggle_id'):
            ach = get_object_or_404(Achievement, pk=request.POST.get('toggle_id'))
            ach.is_published = not ach.is_published
            ach.save()
            messages.success(request, f'Achievement "{ach.title}" status updated.')
            return redirect('academy_panel:manage_achievements')

        if request.POST.get('delete_id'):
            ach = get_object_or_404(Achievement, pk=request.POST.get('delete_id'))
            ach.delete()
            messages.success(request, 'Achievement deleted.')
            return redirect('academy_panel:manage_achievements')

        post_id = request.POST.get('achievement_id')
        target = get_object_or_404(Achievement, pk=post_id) if post_id else None
        form = AchievementForm(request.POST, request.FILES, instance=target)
        if form.is_valid():
            saved = form.save()
            messages.success(request, f'Achievement "{saved.title}" saved.')
            return redirect('academy_panel:manage_achievements')
    else:
        form = AchievementForm(instance=instance)

    return render(request, 'dashboard/content/achievements.html', {
        'achievements': Achievement.objects.all(),
        'form': form,
        'editing': instance,
        'active_nav': 'achievements',
    })


@admin_panel_required
def manage_events_view(request):
    """Add, edit, publish/unpublish, or delete upcoming academy events."""
    edit_id = request.GET.get('edit')
    instance = get_object_or_404(UpcomingEvent, pk=edit_id) if edit_id and edit_id.isdigit() else None

    if request.method == 'POST':
        if request.POST.get('toggle_id'):
            ev = get_object_or_404(UpcomingEvent, pk=request.POST.get('toggle_id'))
            ev.is_published = not ev.is_published
            ev.save()
            messages.success(request, f'Event "{ev.title}" status updated.')
            return redirect('academy_panel:manage_events')

        if request.POST.get('delete_id'):
            ev = get_object_or_404(UpcomingEvent, pk=request.POST.get('delete_id'))
            ev.delete()
            messages.success(request, 'Upcoming event deleted.')
            return redirect('academy_panel:manage_events')

        post_id = request.POST.get('event_id')
        target = get_object_or_404(UpcomingEvent, pk=post_id) if post_id else None
        form = UpcomingEventForm(request.POST, request.FILES, instance=target)
        if form.is_valid():
            saved = form.save()
            messages.success(request, f'Event "{saved.title}" saved.')
            return redirect('academy_panel:manage_events')
    else:
        form = UpcomingEventForm(instance=instance)

    return render(request, 'dashboard/content/events.html', {
        'events': UpcomingEvent.objects.all(),
        'form': form,
        'editing': instance,
        'active_nav': 'events',
    })


@admin_panel_required
def manage_merchandise_view(request):
    """Add, edit, publish/unpublish, or delete academy merchandise & equipment."""
    edit_id = request.GET.get('edit')
    instance = get_object_or_404(MerchandiseItem, pk=edit_id) if edit_id and edit_id.isdigit() else None

    if request.method == 'POST':
        if request.POST.get('toggle_id'):
            item = get_object_or_404(MerchandiseItem, pk=request.POST.get('toggle_id'))
            item.is_published = not item.is_published
            item.save()
            messages.success(request, f'"{item.name}" status updated.')
            return redirect('academy_panel:manage_merchandise')

        if request.POST.get('delete_id'):
            item = get_object_or_404(MerchandiseItem, pk=request.POST.get('delete_id'))
            item.delete()
            messages.success(request, 'Merchandise item deleted.')
            return redirect('academy_panel:manage_merchandise')

        post_id = request.POST.get('item_id')
        target = get_object_or_404(MerchandiseItem, pk=post_id) if post_id else None
        form = MerchandiseItemForm(request.POST, request.FILES, instance=target)
        if form.is_valid():
            saved = form.save()
            messages.success(request, f'"{saved.name}" saved.')
            return redirect('academy_panel:manage_merchandise')
    else:
        form = MerchandiseItemForm(instance=instance)

    return render(request, 'dashboard/content/merchandise.html', {
        'items': MerchandiseItem.objects.all(),
        'form': form,
        'editing': instance,
        'active_nav': 'merchandise',
    })


@admin_panel_required
def manage_academy_info_view(request):
    """Edit academy story, mission, phone, WhatsApp, address, social links & privacy notice."""
    settings_obj = SiteSettings.objects.first() or SiteSettings.objects.create()
    if request.method == 'POST':
        form = AcademyInfoForm(request.POST, instance=settings_obj)
        if form.is_valid():
            form.save()
            messages.success(request, 'Academy information updated across the public website.')
            return redirect('academy_panel:manage_info')
    else:
        form = AcademyInfoForm(instance=settings_obj)

    return render(request, 'dashboard/content/academy_info.html', {
        'form': form,
        'active_nav': 'info',
    })


@admin_panel_required
def manage_appearance_view(request):
    """Manage founder / current master portraits and home hero banners."""
    settings_obj = SiteSettings.objects.first() or SiteSettings.objects.create()
    edit_banner_id = request.GET.get('edit_banner')
    editing_banner = get_object_or_404(Banner, pk=edit_banner_id) if edit_banner_id and edit_banner_id.isdigit() else None

    appearance_form = WebsiteAppearanceForm(instance=settings_obj)
    banner_form = BannerForm(instance=editing_banner)

    if request.method == 'POST':
        action = request.POST.get('action')
        if action == 'save_appearance':
            appearance_form = WebsiteAppearanceForm(request.POST, request.FILES, instance=settings_obj)
            if appearance_form.is_valid():
                saved = appearance_form.save(commit=False)
                # Clamp framing controls for safe CSS use
                saved.founder_image_pos_x = max(0, min(100, int(saved.founder_image_pos_x or 78)))
                saved.founder_image_pos_y = max(0, min(100, int(saved.founder_image_pos_y or 92)))
                try:
                    founder_scale = float(saved.founder_image_scale or 1)
                except (TypeError, ValueError):
                    founder_scale = 1.0
                saved.founder_image_scale = max(0.8, min(2.0, round(founder_scale, 2)))
                saved.founder_image_saturation = max(0, min(200, int(saved.founder_image_saturation or 100)))
                saved.founder_image_intensity = max(0, min(200, int(saved.founder_image_intensity or 100)))
                saved.founder_image_bw = bool(saved.founder_image_bw)

                saved.owner_image_pos_x = max(0, min(100, int(saved.owner_image_pos_x or 50)))
                saved.owner_image_pos_y = max(0, min(100, int(saved.owner_image_pos_y or 20)))
                try:
                    scale = float(saved.owner_image_scale or 1)
                except (TypeError, ValueError):
                    scale = 1.0
                saved.owner_image_scale = max(0.8, min(2.0, round(scale, 2)))
                saved.save()
                appearance_form.save_m2m()
                messages.success(request, 'Founder, master & owner portraits updated.')
                return redirect('academy_panel:manage_appearance')
        elif action == 'save_banner':
            b_id = request.POST.get('banner_id')
            target_b = get_object_or_404(Banner, pk=b_id) if b_id else None
            banner_form = BannerForm(request.POST, request.FILES, instance=target_b)
            if banner_form.is_valid():
                banner_form.save()
                messages.success(request, 'Hero banner saved.')
                return redirect('academy_panel:manage_appearance')
        elif action == 'toggle_banner':
            b = get_object_or_404(Banner, pk=request.POST.get('banner_id'))
            b.is_active = not b.is_active
            b.save()
            messages.success(request, 'Banner status updated.')
            return redirect('academy_panel:manage_appearance')
        elif action == 'delete_banner':
            b = get_object_or_404(Banner, pk=request.POST.get('banner_id'))
            b.delete()
            messages.success(request, 'Banner deleted.')
            return redirect('academy_panel:manage_appearance')

    head_coach = (
        Instructor.objects.filter(is_head_coach=True, is_active=True).first()
        or Instructor.objects.filter(is_active=True).first()
    )
    default_founder_url = static('images/founder-kyoshi-nazar.png')
    founder_display_url = (
        settings_obj.founder_image.url if settings_obj.founder_image else default_founder_url
    )
    master_display_url = (
        settings_obj.current_master_image.url
        if settings_obj.current_master_image
        else (head_coach.photo.url if head_coach and head_coach.photo else '')
    )
    owner_display_url = (
        settings_obj.owner_image.url
        if settings_obj.owner_image
        else master_display_url
    )
    team_display_url = settings_obj.team_image.url if settings_obj.team_image else ''

    return render(request, 'dashboard/content/appearance.html', {
        'appearance_form': appearance_form,
        'banner_form': banner_form,
        'editing_banner': editing_banner,
        'banners': Banner.objects.all(),
        'active_nav': 'appearance',
        'founder_display_url': founder_display_url,
        'master_display_url': master_display_url,
        'owner_display_url': owner_display_url,
        'team_display_url': team_display_url,
        'founder_using_default': not bool(settings_obj.founder_image),
        'master_using_default': not bool(settings_obj.current_master_image),
        'owner_using_default': not bool(settings_obj.owner_image),
        'preview_master_name': (
            settings_obj.current_master_name
            or (head_coach.name if head_coach else 'Current Master')
        ),
        'preview_master_title': (
            settings_obj.current_master_title or 'Director & Chief Instructor'
        ),
        'preview_founder_name': settings_obj.founder_name or 'Kyoshi Nazar Master',
        'preview_founder_title': (
            settings_obj.founder_title
            or '8th Dan Black Belt • Chief Kung-Fu Master of Kerala'
        ),
        'preview_rank': (head_coach.rank_grade if head_coach and head_coach.rank_grade else '3rd Dan Black Belt'),
    })


@admin_panel_required
def manage_testimonials_view(request):
    """Add, edit, publish/hide, or delete student testimonials."""
    edit_id = request.GET.get('edit')
    instance = get_object_or_404(Testimonial, pk=edit_id) if edit_id and edit_id.isdigit() else None

    if request.method == 'POST':
        if request.POST.get('toggle_id'):
            item = get_object_or_404(Testimonial, pk=request.POST.get('toggle_id'))
            item.is_published = not item.is_published
            item.save()
            messages.success(request, f'Testimonial from "{item.name}" status updated.')
            return redirect('academy_panel:manage_testimonials')

        if request.POST.get('delete_id'):
            item = get_object_or_404(Testimonial, pk=request.POST.get('delete_id'))
            item.delete()
            messages.success(request, 'Testimonial deleted.')
            return redirect('academy_panel:manage_testimonials')

        post_id = request.POST.get('testimonial_id')
        target = get_object_or_404(Testimonial, pk=post_id) if post_id else None
        form = TestimonialForm(request.POST, instance=target)
        if form.is_valid():
            saved = form.save()
            messages.success(request, f'Testimonial from "{saved.name}" saved.')
            return redirect('academy_panel:manage_testimonials')
    else:
        form = TestimonialForm(instance=instance)

    return render(request, 'dashboard/content/testimonials.html', {
        'testimonials': Testimonial.objects.all(),
        'form': form,
        'editing': instance,
        'active_nav': 'testimonials',
    })


@admin_panel_required
def manage_branches_view(request):
    """Add, edit, activate/deactivate, or delete academy branches."""
    edit_id = request.GET.get('edit')
    instance = get_object_or_404(AcademyBranch, pk=edit_id) if edit_id and edit_id.isdigit() else None

    if request.method == 'POST':
        if request.POST.get('toggle_id'):
            branch = get_object_or_404(AcademyBranch, pk=request.POST.get('toggle_id'))
            branch.is_active = not branch.is_active
            branch.save()
            messages.success(
                request,
                f'"{branch.name}" is now {"Active" if branch.is_active else "Hidden"}.',
            )
            return redirect('academy_panel:manage_branches')

        if request.POST.get('delete_id'):
            branch = get_object_or_404(AcademyBranch, pk=request.POST.get('delete_id'))
            branch.delete()
            messages.success(request, 'Branch deleted.')
            return redirect('academy_panel:manage_branches')

        post_id = request.POST.get('branch_id')
        target = get_object_or_404(AcademyBranch, pk=post_id) if post_id else None
        form = AcademyBranchForm(request.POST, instance=target)
        if form.is_valid():
            saved = form.save()
            messages.success(request, f'Branch "{saved.name}" saved.')
            return redirect('academy_panel:manage_branches')
    else:
        form = AcademyBranchForm(instance=instance)

    return render(request, 'dashboard/content/branches.html', {
        'branches': AcademyBranch.objects.all(),
        'form': form,
        'editing': instance,
        'active_nav': 'branches',
    })


@admin_panel_required
def manage_team_view(request):
    """Upload About-page team photo and edit the slogan under it."""
    settings_obj = SiteSettings.objects.first() or SiteSettings.objects.create()
    if request.method == 'POST':
        form = TeamPhotoForm(request.POST, request.FILES, instance=settings_obj)
        if form.is_valid():
            form.save()
            messages.success(request, 'Team photo and slogan updated on the About page.')
            return redirect('academy_panel:manage_team')
    else:
        form = TeamPhotoForm(instance=settings_obj)

    return render(request, 'dashboard/content/team.html', {
        'form': form,
        'team_display_url': settings_obj.team_image.url if settings_obj.team_image else '',
        'active_nav': 'team',
    })


@admin_panel_required
def account_settings_view(request):
    """Allow the single Academy Admin to update their password cleanly."""
    if request.method == 'POST':
        form = PasswordChangeForm(request.user, request.POST)
        if form.is_valid():
            user = form.save()
            update_session_auth_hash(request, user)
            messages.success(request, 'Admin password updated successfully.')
            return redirect('academy_panel:account_settings')
    else:
        form = PasswordChangeForm(request.user)

    for field in form.fields.values():
        field.widget.attrs['class'] = 'form-control'

    return render(request, 'dashboard/content/account_settings.html', {
        'form': form,
        'active_nav': 'account',
    })
