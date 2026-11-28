from .models import SiteSettings, GeneralEnquiry
from admissions.models import AdmissionApplication


def site_settings(request):
    """Inject global academy settings and staff inbox counts into templates."""
    settings_obj = SiteSettings.objects.first()
    if settings_obj is None:
        settings_obj = SiteSettings(academy_name='Greentrack Martial Arts')

    ctx = {
        'site_settings': settings_obj,
        'new_enquiries_count': 0,
        'new_applications_count': 0,
    }
    user = getattr(request, 'user', None)
    if user and user.is_authenticated and user.is_staff:
        ctx['new_enquiries_count'] = GeneralEnquiry.objects.filter(status='New').count()
        ctx['new_applications_count'] = AdmissionApplication.objects.filter(status='New').count()
    return ctx
