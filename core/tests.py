from datetime import date, time
from io import BytesIO
import json
from PIL import Image
from django.core.cache import cache
from django.core.exceptions import ValidationError
from django.core.files.uploadedfile import SimpleUploadedFile
from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse

from core.models import SiteSettings, Banner
from core.validators import validate_safe_image
from courses.models import Course, Instructor, AgeCategory
from timetable.models import ClassSession
from admissions.models import AdmissionApplication
from gallery.models import GalleryCategory, GalleryItem
from achievements.models import Achievement

User = get_user_model()


class GreentrackWebsiteTests(TestCase):
    def setUp(self):
        cache.clear()
        self.settings = SiteSettings.objects.create(academy_name='Greentrack Martial Arts')
        self.banner = Banner.objects.create(title='Test Hero', subtitle='Karate & Boxing', is_active=True)
        self.age_kids = AgeCategory.objects.create(name='Kids', min_age=5, max_age=11)
        self.instructor = Instructor.objects.create(
            name='Sensei Kenji', role='Head Coach', is_head_coach=True,
            disciplines='Karate', qualifications='Level 4', experience='15 yrs', biography='Bio',
        )
        self.active_course = Course.objects.create(
            name='Karate Training', discipline='Karate', summary='Karate basics',
            description='Full desc', skills_covered='Stances\nBlocks',
            age_category=self.age_kids, age_group='Ages 5-11', is_active=True, is_featured=True,
        )
        self.inactive_course = Course.objects.create(
            name='Archived Class', discipline='Boxing', summary='Old',
            description='Desc', skills_covered='Jab', is_active=False,
        )
        self.session = ClassSession.objects.create(
            course=self.active_course, instructor=self.instructor, weekday=0,
            start_time=time(17, 0), end_time=time(18, 0), location='Main Mat', is_active=True,
        )
        cat = GalleryCategory.objects.create(name='Training Photos')
        GalleryItem.objects.create(
            category=cat, title='Training Session', minor_consent_verified=True, is_published=True,
        )
        Achievement.objects.create(
            title='Gold Cup', event_name='Open 2026', award='Gold', date=date(2026, 10, 1),
            description='Won gold', is_published=True,
        )
        self.admin_user = User.objects.create_user(
            'admin', password='Password123!', is_staff=True, is_superuser=True,
        )
        self.regular_user = User.objects.create_user(
            'student', password='Password123!', is_staff=False, is_superuser=False,
        )

    def test_public_spa_and_api_render_200(self):
        for path in ['/', '/courses', '/about', '/gallery', '/achievements', '/shop', '/timetable', '/admission', '/contact']:
            res = self.client.get(path)
            self.assertEqual(res.status_code, 200, f'Failed SPA route: {path}')

        api_res = self.client.get(reverse('public_data'))
        self.assertEqual(api_res.status_code, 200)
        payload = api_res.json()
        course_names = [c['name'] for c in payload['courses']]
        self.assertIn('Karate Training', course_names)
        self.assertNotIn('Archived Class', course_names)

    def test_admission_validation_minor_requires_guardian_and_consent(self):
        res = self.client.post(
            reverse('submit_application'),
            data=json.dumps({
                'student_name': 'Young Learner',
                'date_of_birth': '2016-05-01',
                'guardian_name': '',
                'phone': '123',
                'course': self.active_course.pk,
                'experience': 'None / Complete Beginner',
                'consent_given': False,
            }),
            content_type='application/json',
        )
        self.assertEqual(res.status_code, 400)
        self.assertEqual(AdmissionApplication.objects.count(), 0)

    def test_admission_rejects_inactive_course(self):
        res = self.client.post(
            reverse('submit_application'),
            data=json.dumps({
                'student_name': 'Adult Student',
                'date_of_birth': '1995-05-01',
                'guardian_name': '',
                'phone': '+44 7700 900111',
                'course': self.inactive_course.pk,
                'experience': 'None / Complete Beginner',
                'consent_given': True,
            }),
            content_type='application/json',
        )
        self.assertEqual(res.status_code, 400)
        self.assertEqual(AdmissionApplication.objects.count(), 0)

    def test_valid_admission_creates_unguessable_ref(self):
        res = self.client.post(
            reverse('submit_application'),
            data=json.dumps({
                'student_name': 'Private Applicant Name',
                'date_of_birth': '2015-04-10',
                'guardian_name': 'Parent Secret Name',
                'phone': '+44 7700 900123',
                'email': 'secret@example.com',
                'course': self.active_course.pk,
                'experience': 'None / Complete Beginner',
                'consent_given': True,
            }),
            content_type='application/json',
        )
        self.assertEqual(res.status_code, 201)
        self.assertEqual(AdmissionApplication.objects.count(), 1)
        app = AdmissionApplication.objects.first()
        self.assertTrue(app.reference.startswith('GMA-'))
        self.assertEqual(res.json().get('reference'), app.reference)

    def test_single_admin_panel_access_control(self):
        res = self.client.get(reverse('academy_panel:overview'))
        self.assertEqual(res.status_code, 302)

        # Non-staff user cannot access academy panel
        self.client.login(username='student', password='Password123!')
        res_non_staff = self.client.get(reverse('academy_panel:overview'))
        self.assertEqual(res_non_staff.status_code, 302)
        self.client.logout()

        # Staff user can access every editing section
        self.client.login(username='admin', password='Password123!')
        admin_urls = [
            reverse('academy_panel:overview'),
            reverse('academy_panel:content_hub'),
            reverse('academy_panel:applications'),
            reverse('academy_panel:enquiries'),
            reverse('academy_panel:manage_courses'),
            reverse('academy_panel:manage_instructors'),
            reverse('academy_panel:manage_timetable'),
            reverse('academy_panel:manage_gallery'),
            reverse('academy_panel:manage_achievements'),
            reverse('academy_panel:manage_info'),
            reverse('academy_panel:manage_appearance'),
            reverse('academy_panel:account_settings'),
        ]
        for url in admin_urls:
            self.assertEqual(self.client.get(url).status_code, 200, f'Failed admin URL: {url}')

    def test_sqli_input_safety_and_logout_post_only(self):
        # SQLi-like payload in login and admin search does not bypass auth or error
        res_login = self.client.post(
            reverse('academy_panel:login'),
            {'username': "' OR '1'='1", 'password': "' OR '1'='1"},
        )
        self.assertEqual(res_login.status_code, 200)
        self.assertFalse(res_login.wsgi_request.user.is_authenticated)

        self.client.login(username='admin', password='Password123!')
        res_search = self.client.get(reverse('academy_panel:applications'), {'q': "'; DROP TABLE admissions_admissionapplication; --"})
        self.assertEqual(res_search.status_code, 200)

        # GET logout must be rejected (405); POST logout succeeds
        self.assertEqual(self.client.get(reverse('academy_panel:logout')).status_code, 405)
        self.assertEqual(self.client.post(reverse('academy_panel:logout')).status_code, 302)

    def test_login_rate_limit_enforced_across_spoofed_xff(self):
        for i in range(8):
            res = self.client.post(
                reverse('academy_panel:login'),
                {'username': 'admin', 'password': 'WrongPassword!'},
                HTTP_X_FORWARDED_FOR=f'10.0.0.{i + 1}',
            )
            self.assertEqual(res.status_code, 200)

        blocked = self.client.post(
            reverse('academy_panel:login'),
            {'username': 'admin', 'password': 'Password123!'},
            HTTP_X_FORWARDED_FOR='10.0.0.99',
        )
        self.assertEqual(blocked.status_code, 429)

    def test_public_api_rate_limit(self):
        url = reverse('submit_enquiry')
        for _ in range(10):
            res = self.client.post(
                url,
                data=json.dumps({'name': 'Test', 'email': 'test@example.com', 'message': ''}),
                content_type='application/json',
            )
            self.assertEqual(res.status_code, 400)
        limited = self.client.post(
            url,
            data=json.dumps({'name': 'Test', 'email': 'test@example.com', 'message': ''}),
            content_type='application/json',
        )
        self.assertEqual(limited.status_code, 429)

    def test_safe_image_validator(self):
        bad_file = SimpleUploadedFile('malware.exe', b'not-an-image', content_type='application/octet-stream')
        with self.assertRaises(ValidationError):
            validate_safe_image(bad_file)

        buf = BytesIO()
        Image.new('RGB', (20, 20), color='navy').save(buf, format='JPEG')
        buf.seek(0)
        good_file = SimpleUploadedFile('valid.jpg', buf.read(), content_type='image/jpeg')
        validate_safe_image(good_file)
