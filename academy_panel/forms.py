from django import forms
from core.models import SiteSettings, Banner, UpcomingEvent, Testimonial, AcademyBranch, MerchandiseItem
from courses.models import Course, Instructor, AgeCategory
from timetable.models import ClassSession
from admissions.models import AdmissionApplication, ApplicationNote
from gallery.models import GalleryItem
from achievements.models import Achievement


class StaffLoginForm(forms.Form):
    username = forms.CharField(
        widget=forms.TextInput(attrs={
            'class': 'form-control form-control-lg',
            'placeholder': 'Enter admin username',
            'autofocus': True,
        })
    )
    password = forms.CharField(
        widget=forms.PasswordInput(attrs={
            'class': 'form-control form-control-lg',
            'placeholder': 'Enter admin password',
        })
    )


class AdminOTPForm(forms.Form):
    otp = forms.CharField(
        max_length=6,
        min_length=6,
        widget=forms.TextInput(attrs={
            'class': 'form-control form-control-lg gt-otp-input',
            'placeholder': '000000',
            'inputmode': 'numeric',
            'autocomplete': 'one-time-code',
            'autofocus': True,
        })
    )


class CourseForm(forms.ModelForm):
    class Meta:
        model = Course
        fields = [
            'name', 'discipline', 'summary', 'description', 'skills_covered',
            'prerequisites', 'image', 'age_category', 'age_group', 'level',
            'class_frequency', 'duration', 'fee', 'currency', 'fee_period',
            'joining_fee_note', 'instructor', 'is_featured', 'is_active', 'sort_order',
        ]
        widgets = {
            'name': forms.TextInput(attrs={'class': 'form-control'}),
            'discipline': forms.Select(attrs={'class': 'form-select'}),
            'summary': forms.TextInput(attrs={'class': 'form-control'}),
            'description': forms.Textarea(attrs={'class': 'form-control', 'rows': 4}),
            'skills_covered': forms.Textarea(attrs={'class': 'form-control', 'rows': 4}),
            'prerequisites': forms.TextInput(attrs={'class': 'form-control'}),
            'image': forms.ClearableFileInput(attrs={'class': 'form-control', 'accept': 'image/*', 'data-crop-preset': '1.6', 'data-crop-label': 'Course Card (16:10)'}),
            'age_category': forms.Select(attrs={'class': 'form-select'}),
            'age_group': forms.TextInput(attrs={'class': 'form-control'}),
            'level': forms.Select(attrs={'class': 'form-select'}),
            'class_frequency': forms.TextInput(attrs={'class': 'form-control'}),
            'duration': forms.TextInput(attrs={'class': 'form-control'}),
            'fee': forms.NumberInput(attrs={'class': 'form-control', 'step': '0.01'}),
            'currency': forms.TextInput(attrs={'class': 'form-control'}),
            'fee_period': forms.TextInput(attrs={'class': 'form-control'}),
            'joining_fee_note': forms.TextInput(attrs={'class': 'form-control'}),
            'instructor': forms.Select(attrs={'class': 'form-select'}),
            'is_featured': forms.CheckboxInput(attrs={'class': 'form-check-input'}),
            'is_active': forms.CheckboxInput(attrs={'class': 'form-check-input'}),
            'sort_order': forms.NumberInput(attrs={'class': 'form-control'}),
        }


class InstructorForm(forms.ModelForm):
    class Meta:
        model = Instructor
        fields = [
            'name', 'role', 'is_head_coach', 'photo', 'disciplines',
            'rank_grade', 'qualifications', 'experience', 'biography',
            'sort_order', 'is_active',
        ]
        widgets = {
            'name': forms.TextInput(attrs={'class': 'form-control'}),
            'role': forms.TextInput(attrs={'class': 'form-control'}),
            'is_head_coach': forms.CheckboxInput(attrs={'class': 'form-check-input'}),
            'photo': forms.ClearableFileInput(attrs={'class': 'form-control', 'accept': 'image/*', 'data-crop-preset': '0.8', 'data-crop-label': 'Instructor Portrait (4:5)'}),
            'disciplines': forms.TextInput(attrs={'class': 'form-control'}),
            'rank_grade': forms.TextInput(attrs={'class': 'form-control'}),
            'qualifications': forms.TextInput(attrs={'class': 'form-control'}),
            'experience': forms.TextInput(attrs={'class': 'form-control'}),
            'biography': forms.Textarea(attrs={'class': 'form-control', 'rows': 4}),
            'sort_order': forms.NumberInput(attrs={'class': 'form-control'}),
            'is_active': forms.CheckboxInput(attrs={'class': 'form-check-input'}),
        }

    def clean_sort_order(self):
        value = self.cleaned_data.get('sort_order')
        return 1 if value is None else value


class ClassSessionForm(forms.ModelForm):
    class Meta:
        model = ClassSession
        fields = [
            'course', 'instructor', 'weekday', 'start_time', 'end_time',
            'age_category', 'age_group', 'location', 'capacity', 'is_active',
        ]
        widgets = {
            'course': forms.Select(attrs={'class': 'form-select'}),
            'instructor': forms.Select(attrs={'class': 'form-select'}),
            'weekday': forms.Select(attrs={'class': 'form-select'}),
            'start_time': forms.TimeInput(attrs={'class': 'form-control', 'type': 'time'}),
            'end_time': forms.TimeInput(attrs={'class': 'form-control', 'type': 'time'}),
            'age_category': forms.Select(attrs={'class': 'form-select'}),
            'age_group': forms.TextInput(attrs={'class': 'form-control'}),
            'location': forms.TextInput(attrs={'class': 'form-control'}),
            'capacity': forms.NumberInput(attrs={'class': 'form-control'}),
            'is_active': forms.CheckboxInput(attrs={'class': 'form-check-input'}),
        }


class AgeCategoryForm(forms.ModelForm):
    class Meta:
        model = AgeCategory
        fields = ['name', 'min_age', 'max_age', 'description', 'sort_order', 'is_active']
        widgets = {
            'name': forms.TextInput(attrs={'class': 'form-control'}),
            'min_age': forms.NumberInput(attrs={'class': 'form-control'}),
            'max_age': forms.NumberInput(attrs={'class': 'form-control'}),
            'description': forms.TextInput(attrs={'class': 'form-control'}),
            'sort_order': forms.NumberInput(attrs={'class': 'form-control'}),
            'is_active': forms.CheckboxInput(attrs={'class': 'form-check-input'}),
        }


class GalleryItemForm(forms.ModelForm):
    class Meta:
        model = GalleryItem
        fields = [
            'category', 'media_type', 'title', 'image', 'video_url',
            'caption', 'event_date', 'minor_consent_verified', 'is_published',
        ]
        widgets = {
            'category': forms.Select(attrs={'class': 'form-select'}),
            'media_type': forms.Select(attrs={'class': 'form-select'}),
            'title': forms.TextInput(attrs={'class': 'form-control'}),
            'image': forms.ClearableFileInput(attrs={'class': 'form-control', 'accept': 'image/*', 'data-crop-preset': '1.3333', 'data-crop-label': 'Gallery Card (4:3)'}),
            'video_url': forms.URLInput(attrs={'class': 'form-control', 'placeholder': 'https://www.youtube.com/watch?v=...'}),
            'caption': forms.TextInput(attrs={'class': 'form-control'}),
            'event_date': forms.DateInput(attrs={'class': 'form-control', 'type': 'date'}),
            'minor_consent_verified': forms.CheckboxInput(attrs={'class': 'form-check-input'}),
            'is_published': forms.CheckboxInput(attrs={'class': 'form-check-input'}),
        }


class AchievementForm(forms.ModelForm):
    class Meta:
        model = Achievement
        fields = [
            'title', 'event_name', 'award', 'person_or_team',
            'consent_confirmed', 'date', 'description', 'certificate_image', 'is_published',
        ]
        widgets = {
            'title': forms.TextInput(attrs={'class': 'form-control'}),
            'event_name': forms.TextInput(attrs={'class': 'form-control'}),
            'award': forms.TextInput(attrs={'class': 'form-control'}),
            'person_or_team': forms.TextInput(attrs={'class': 'form-control'}),
            'consent_confirmed': forms.CheckboxInput(attrs={'class': 'form-check-input'}),
            'date': forms.DateInput(attrs={'class': 'form-control', 'type': 'date'}),
            'description': forms.Textarea(attrs={'class': 'form-control', 'rows': 3}),
            'certificate_image': forms.ClearableFileInput(attrs={'class': 'form-control', 'accept': 'image/*', 'data-crop-preset': '1.3333', 'data-crop-label': 'Achievement Card (4:3)'}),
            'is_published': forms.CheckboxInput(attrs={'class': 'form-check-input'}),
        }


class AcademyInfoForm(forms.ModelForm):
    class Meta:
        model = SiteSettings
        fields = [
            'academy_name', 'tagline', 'phone', 'whatsapp', 'footer_whatsapp', 'email', 'address',
            'opening_hours', 'map_url', 'map_embed_url', 'instagram_url', 'facebook_url',
            'youtube_url', 'google_site_verification', 'founded_year', 'academy_story',
            'training_philosophy', 'footer_text', 'privacy_notice',
        ]
        widgets = {
            'academy_name': forms.TextInput(attrs={'class': 'form-control'}),
            'tagline': forms.TextInput(attrs={'class': 'form-control'}),
            'phone': forms.TextInput(attrs={'class': 'form-control'}),
            'whatsapp': forms.TextInput(attrs={
                'class': 'form-control',
                'placeholder': 'e.g. 919876543210',
            }),
            'footer_whatsapp': forms.TextInput(attrs={
                'class': 'form-control',
                'placeholder': 'e.g. 919876543210 (footer only)',
            }),
            'email': forms.EmailInput(attrs={'class': 'form-control'}),
            'address': forms.Textarea(attrs={'class': 'form-control', 'rows': 2}),
            'opening_hours': forms.TextInput(attrs={'class': 'form-control'}),
            'map_url': forms.URLInput(attrs={'class': 'form-control'}),
            'map_embed_url': forms.URLInput(attrs={'class': 'form-control'}),
            'instagram_url': forms.URLInput(attrs={'class': 'form-control'}),
            'facebook_url': forms.URLInput(attrs={'class': 'form-control'}),
            'youtube_url': forms.URLInput(attrs={'class': 'form-control'}),
            'google_site_verification': forms.TextInput(attrs={
                'class': 'form-control',
                'placeholder': 'Google Search Console verification token',
            }),
            'founded_year': forms.NumberInput(attrs={'class': 'form-control'}),
            'academy_story': forms.Textarea(attrs={'class': 'form-control', 'rows': 4}),
            'training_philosophy': forms.Textarea(attrs={'class': 'form-control', 'rows': 4}),
            'footer_text': forms.TextInput(attrs={'class': 'form-control'}),
            'privacy_notice': forms.Textarea(attrs={'class': 'form-control', 'rows': 4}),
        }


class WebsiteAppearanceForm(forms.ModelForm):
    class Meta:
        model = SiteSettings
        fields = [
            'founder_name',
            'founder_title',
            'founder_image',
            'founder_image_pos_x',
            'founder_image_pos_y',
            'founder_image_scale',
            'founder_image_saturation',
            'founder_image_intensity',
            'founder_image_bw',
            'current_master_name',
            'current_master_title',
            'current_master_image',
            'owner_image',
            'owner_image_pos_x',
            'owner_image_pos_y',
            'owner_image_scale',
            'team_image',
            'team_slogan',
        ]
        widgets = {
            'founder_name': forms.TextInput(attrs={
                'class': 'form-control form-control-lg',
                'placeholder': 'Founder full name',
            }),
            'founder_title': forms.TextInput(attrs={
                'class': 'form-control',
                'placeholder': 'Rank / legacy line',
            }),
            'founder_image': forms.ClearableFileInput(attrs={
                'class': 'form-control',
                'accept': 'image/*',
                'data-crop-preset': '0.8',
                'data-crop-label': 'Founder Portrait (4:5)',
            }),
            'founder_image_pos_x': forms.HiddenInput(attrs={'id': 'id_founder_image_pos_x'}),
            'founder_image_pos_y': forms.HiddenInput(attrs={'id': 'id_founder_image_pos_y'}),
            'founder_image_scale': forms.HiddenInput(attrs={'id': 'id_founder_image_scale'}),
            'founder_image_saturation': forms.HiddenInput(attrs={'id': 'id_founder_image_saturation'}),
            'founder_image_intensity': forms.HiddenInput(attrs={'id': 'id_founder_image_intensity'}),
            'founder_image_bw': forms.CheckboxInput(attrs={
                'class': 'form-check-input',
                'id': 'id_founder_image_bw',
            }),
            'current_master_name': forms.TextInput(attrs={
                'class': 'form-control form-control-lg',
                'placeholder': 'Current master / director name',
            }),
            'current_master_title': forms.TextInput(attrs={
                'class': 'form-control',
                'placeholder': 'Director & Chief Instructor',
            }),
            'current_master_image': forms.ClearableFileInput(attrs={
                'class': 'form-control',
                'accept': 'image/*',
                'data-crop-preset': '0.8',
                'data-crop-label': 'Current Master Portrait (4:5)',
            }),
            'owner_image': forms.ClearableFileInput(attrs={
                'class': 'form-control',
                'accept': 'image/*',
                'data-crop-preset': '0.8',
                'data-crop-label': 'Owner Portrait (4:5)',
                'id': 'id_owner_image',
            }),
            'owner_image_pos_x': forms.HiddenInput(attrs={'id': 'id_owner_image_pos_x'}),
            'owner_image_pos_y': forms.HiddenInput(attrs={'id': 'id_owner_image_pos_y'}),
            'owner_image_scale': forms.HiddenInput(attrs={'id': 'id_owner_image_scale'}),
            'team_image': forms.ClearableFileInput(attrs={
                'class': 'form-control',
                'accept': 'image/*',
                'data-crop-label': 'Our Team Photo',
            }),
            'team_slogan': forms.TextInput(attrs={
                'class': 'form-control',
                'placeholder': 'One dojo. One family. Discipline that lasts a lifetime.',
            }),
        }


class BannerForm(forms.ModelForm):
    class Meta:
        model = Banner
        fields = [
            'title', 'subtitle', 'proof_point', 'image', 'button_text', 'button_url',
            'secondary_button_text', 'secondary_button_url', 'sort_order', 'is_active',
        ]
        widgets = {
            'title': forms.TextInput(attrs={'class': 'form-control'}),
            'subtitle': forms.TextInput(attrs={'class': 'form-control'}),
            'proof_point': forms.TextInput(attrs={'class': 'form-control'}),
            'image': forms.ClearableFileInput(attrs={'class': 'form-control', 'accept': 'image/*', 'data-crop-preset': '1.7778', 'data-crop-label': 'Hero / Banner (16:9)'}),
            'button_text': forms.TextInput(attrs={'class': 'form-control'}),
            'button_url': forms.TextInput(attrs={'class': 'form-control'}),
            'secondary_button_text': forms.TextInput(attrs={'class': 'form-control'}),
            'secondary_button_url': forms.TextInput(attrs={'class': 'form-control'}),
            'sort_order': forms.NumberInput(attrs={'class': 'form-control'}),
            'is_active': forms.CheckboxInput(attrs={'class': 'form-check-input'}),
        }


class ApplicationStatusForm(forms.ModelForm):
    class Meta:
        model = AdmissionApplication
        fields = ['status']
        widgets = {
            'status': forms.Select(attrs={'class': 'form-select'}),
        }


class ApplicationNoteForm(forms.ModelForm):
    class Meta:
        model = ApplicationNote
        fields = ['note', 'follow_up_at']
        widgets = {
            'note': forms.Textarea(attrs={'class': 'form-control', 'rows': 3, 'placeholder': 'Record call outcome, trial details or internal follow-up notes...'}),
            'follow_up_at': forms.DateInput(attrs={'class': 'form-control', 'type': 'date'}),
        }


class UpcomingEventForm(forms.ModelForm):
    class Meta:
        model = UpcomingEvent
        fields = [
            'title', 'category', 'event_date', 'event_time', 'location',
            'description', 'image', 'cta_label', 'cta_url', 'sort_order', 'is_published',
        ]
        widgets = {
            'title': forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'e.g. Kozhikode District Karate Championship'}),
            'category': forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Optional: Tournament, Belt Grading, Workshop'}),
            'event_date': forms.DateInput(attrs={'class': 'form-control', 'type': 'date'}),
            'event_time': forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Optional: e.g. 9:00 AM – 4:00 PM'}),
            'location': forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Optional: e.g. Areekkad Dojo, Kozhikode'}),
            'description': forms.Textarea(attrs={'class': 'form-control', 'rows': 3, 'placeholder': 'Optional event details...'}),
            'image': forms.ClearableFileInput(attrs={'class': 'form-control', 'accept': 'image/*', 'data-crop-preset': '1.6', 'data-crop-label': 'Event Card (16:10)'}),
            'cta_label': forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Optional: Enquire / Register'}),
            'cta_url': forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Optional: /admission'}),
            'sort_order': forms.NumberInput(attrs={'class': 'form-control'}),
            'is_published': forms.CheckboxInput(attrs={'class': 'form-check-input'}),
        }


class TestimonialForm(forms.ModelForm):
    class Meta:
        model = Testimonial
        fields = ['quote', 'name', 'role', 'focus', 'sort_order', 'is_published']
        widgets = {
            'quote': forms.Textarea(attrs={
                'class': 'form-control',
                'rows': 4,
                'placeholder': 'Student or parent quote…',
            }),
            'name': forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'e.g. Anitha R.'}),
            'role': forms.TextInput(attrs={
                'class': 'form-control',
                'placeholder': 'e.g. Parent • Kids Karate Batch',
            }),
            'focus': forms.TextInput(attrs={
                'class': 'form-control',
                'placeholder': 'e.g. Kids Karate',
            }),
            'sort_order': forms.NumberInput(attrs={'class': 'form-control'}),
            'is_published': forms.CheckboxInput(attrs={'class': 'form-check-input'}),
        }


class MerchandiseItemForm(forms.ModelForm):
    class Meta:
        model = MerchandiseItem
        fields = [
            'name', 'category', 'description', 'sizes', 'image',
            'price', 'price_note', 'sort_order', 'is_published',
        ]
        widgets = {
            'name': forms.TextInput(attrs={
                'class': 'form-control',
                'placeholder': 'e.g. Academy Training T-Shirt',
            }),
            'category': forms.Select(attrs={'class': 'form-select'}),
            'description': forms.Textarea(attrs={
                'class': 'form-control',
                'rows': 3,
                'placeholder': 'Specifications, fabric, features…',
            }),
            'sizes': forms.TextInput(attrs={
                'class': 'form-control',
                'placeholder': 'e.g. S, M, L, XL (comma-separated for size picker)',
            }),
            'image': forms.ClearableFileInput(attrs={
                'class': 'form-control',
                'accept': 'image/*',
                'data-crop-preset': '1',
                'data-crop-label': 'Product Photo (1:1)',
            }),
            'price': forms.NumberInput(attrs={
                'class': 'form-control',
                'placeholder': 'Optional: e.g. 499',
                'step': '0.01',
                'min': '0',
            }),
            'price_note': forms.TextInput(attrs={
                'class': 'form-control',
                'placeholder': 'Shown when price is blank',
            }),
            'sort_order': forms.NumberInput(attrs={'class': 'form-control'}),
            'is_published': forms.CheckboxInput(attrs={'class': 'form-check-input'}),
        }


class AcademyBranchForm(forms.ModelForm):
    class Meta:
        model = AcademyBranch
        fields = [
            'name', 'address', 'in_charge', 'phone',
            'map_query', 'map_url', 'sort_order', 'is_active',
        ]
        widgets = {
            'name': forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'e.g. Areekkad Branch'}),
            'address': forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Street / area, Kozhikode'}),
            'in_charge': forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Branch in-charge name'}),
            'phone': forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Contact number'}),
            'map_query': forms.TextInput(attrs={
                'class': 'form-control',
                'placeholder': 'Embed query: Area+Kozhikode',
            }),
            'map_url': forms.URLInput(attrs={
                'class': 'form-control',
                'placeholder': 'https://maps.google.com/...',
            }),
            'sort_order': forms.NumberInput(attrs={'class': 'form-control'}),
            'is_active': forms.CheckboxInput(attrs={'class': 'form-check-input'}),
        }


class TeamPhotoForm(forms.ModelForm):
    class Meta:
        model = SiteSettings
        fields = ['team_image', 'team_slogan']
        widgets = {
            'team_image': forms.ClearableFileInput(attrs={
                'class': 'form-control',
                'accept': 'image/*',
                'data-crop-preset': '1.7778',
                'data-crop-label': 'About Team Photo · 16:9',
            }),
            'team_slogan': forms.TextInput(attrs={
                'class': 'form-control',
                'placeholder': 'One dojo. One family. Discipline that lasts a lifetime.',
                'maxlength': '220',
            }),
        }
