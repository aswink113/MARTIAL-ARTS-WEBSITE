from django.db import models
from .validators import validate_safe_image


class SiteSettings(models.Model):
    """Global configurable academy settings, branding, contact and theme options."""

    academy_name = models.CharField(max_length=150, default='Greentrack Martial Arts')
    tagline = models.CharField(
        max_length=200,
        default='Build Strength. Discipline. Confidence.',
    )
    logo = models.ImageField(
        upload_to='branding/',
        blank=True,
        null=True,
        validators=[validate_safe_image],
    )
    phone = models.CharField(max_length=40, default='+91 98765 43210')
    whatsapp = models.CharField(
        max_length=40,
        default='919876543210',
        verbose_name='WhatsApp enquiry number',
        help_text='Digits with country code, no + or spaces. Used for floating chat, shop, admission, and “WhatsApp Enquiry” buttons.',
    )
    footer_whatsapp = models.CharField(
        max_length=40,
        blank=True,
        default='',
        verbose_name='Footer WhatsApp number',
        help_text='Digits with country code, no + or spaces. Shown/linked in the website footer. Leave blank to reuse the enquiry number.',
    )
    email = models.EmailField(default='admissions@greentrackmartialarts.in')
    address = models.TextField(
        default='42 Greentrack Dojo, 100 Feet Road, Indiranagar, Bengaluru 560038',
    )
    opening_hours = models.CharField(
        max_length=200,
        default='Mon–Fri: 6:00 AM – 9:00 PM | Sat–Sun: 7:30 AM – 4:00 PM',
    )
    map_url = models.URLField(
        blank=True,
        default='https://maps.google.com/?q=Indiranagar+Bengaluru',
        help_text='Verified Google Maps directions link.',
    )
    map_embed_url = models.URLField(
        blank=True,
        default='',
        help_text='Optional Google Maps embed iframe URL.',
    )
    instagram_url = models.URLField(blank=True, default='https://www.instagram.com/greentrack_martialarts/')
    facebook_url = models.URLField(blank=True, default='https://facebook.com/')
    youtube_url = models.URLField(blank=True, default='')
    google_site_verification = models.CharField(
        max_length=120,
        blank=True,
        default='',
        help_text='Paste the Google Search Console verification token only (content= value).',
    )

    # Brand & Theme Settings (Blueprint Section 3 & 11)
    primary_color = models.CharField(max_length=20, default='#14243A')
    action_color = models.CharField(max_length=20, default='#D83A3A')
    accent_color = models.CharField(max_length=20, default='#E6A23C')
    show_fees_publicly = models.BooleanField(
        default=True,
        help_text='Show monthly course fees on Courses and Timetable pages.',
    )

    # Founder & Current Master (public website legacy / leadership)
    founder_name = models.CharField(max_length=120, default='Kyoshi Nazar Master')
    founder_title = models.CharField(
        max_length=200,
        blank=True,
        default='8th Dan Black Belt • Chief Kung-Fu Master of Kerala',
    )
    founder_image = models.ImageField(
        upload_to='branding/founder/',
        blank=True,
        null=True,
        validators=[validate_safe_image],
    )
    founder_image_pos_x = models.PositiveSmallIntegerField(
        default=78,
        help_text='Horizontal full-screen position 0–100 for founder portrait.',
    )
    founder_image_pos_y = models.PositiveSmallIntegerField(
        default=92,
        help_text='Vertical full-screen position 0–100 (100 = bottom of section).',
    )
    founder_image_scale = models.DecimalField(
        max_digits=4,
        decimal_places=2,
        default=1.00,
        help_text='Zoom scale for founder portrait (0.80–2.00).',
    )
    founder_image_saturation = models.PositiveSmallIntegerField(
        default=100,
        help_text='Colour saturation 0–200 (100 = normal).',
    )
    founder_image_intensity = models.PositiveSmallIntegerField(
        default=100,
        help_text='Brightness / intensity 0–200 (100 = normal).',
    )
    founder_image_bw = models.BooleanField(
        default=False,
        help_text='Display founder portrait in black and white.',
    )
    current_master_name = models.CharField(max_length=120, blank=True, default='')
    current_master_title = models.CharField(
        max_length=200,
        blank=True,
        default='Director & Chief Instructor',
    )
    current_master_image = models.ImageField(
        upload_to='branding/master/',
        blank=True,
        null=True,
        validators=[validate_safe_image],
    )
    # Owner portrait framing (preview + pan/zoom on public site)
    owner_image = models.ImageField(
        upload_to='branding/owner/',
        blank=True,
        null=True,
        validators=[validate_safe_image],
        help_text='Optional owner/academy portrait. Falls back to Current Master image when empty.',
    )
    owner_image_pos_x = models.PositiveSmallIntegerField(
        default=50,
        help_text='Horizontal focal point 0–100 (object-position).',
    )
    owner_image_pos_y = models.PositiveSmallIntegerField(
        default=20,
        help_text='Vertical focal point 0–100 (object-position).',
    )
    owner_image_scale = models.DecimalField(
        max_digits=4,
        decimal_places=2,
        default=1.00,
        help_text='Zoom scale for owner portrait (0.80–2.00).',
    )

    # About page — Our Team
    team_image = models.ImageField(
        upload_to='branding/team/',
        blank=True,
        null=True,
        validators=[validate_safe_image],
        help_text='Group / coaching team photo shown on the About page.',
    )
    team_slogan = models.CharField(
        max_length=220,
        blank=True,
        default='One dojo. One family. Discipline that lasts a lifetime.',
        help_text='Short slogan shown under the team photo on the About page.',
    )

    # About & Philosophy
    founded_year = models.PositiveIntegerField(default=2014)
    academy_story = models.TextField(
        default=(
            'Founded in 2014, Greentrack Martial Arts was established to provide structured, '
            'safe, and welcoming martial arts education for children, teens, and adults. '
            'Our academy blends traditional martial values—respect, self-control, and perseverance—with '
            'modern coaching science.'
        ),
    )
    training_philosophy = models.TextField(
        default=(
            'Every student progresses at a clear, structured pace built on safety, technical mastery, '
            'physical conditioning, and mental confidence. Whether stepping onto the mats for fitness, '
            'personal safety, or tournament competition, our instructors guide each learner personally.'
        ),
    )
    footer_text = models.CharField(
        max_length=255,
        default='Structured Karate, Boxing, Kung Fu, and practical Self-Defence training for all ages.',
    )
    privacy_notice = models.TextField(
        default=(
            'Greentrack Martial Arts collects admission and enquiry details solely to respond to your '
            'training request, schedule trial assessments, and manage academy enrolment. Minor applicant '
            'information requires parent or guardian consent. Personal data is restricted to authorised '
            'academy staff, never sold or exposed publicly, and retained only as long as necessary for '
            'enrolment or legal compliance. To request data deletion, contact our academy office.'
        ),
    )
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Academy Information'
        verbose_name_plural = 'Academy Information'

    def __str__(self):
        return self.academy_name


class Banner(models.Model):
    """Hero banner slides displayed on the home page."""

    title = models.CharField(max_length=160)
    subtitle = models.CharField(max_length=280)
    proof_point = models.CharField(
        max_length=120,
        blank=True,
        help_text='Verified badge/stat, e.g. "Certified Coaches • Ages 5 to Adult".',
    )
    image = models.ImageField(
        upload_to='banners/',
        blank=True,
        null=True,
        validators=[validate_safe_image],
    )
    button_text = models.CharField(max_length=50, default='Join Now')
    button_url = models.CharField(max_length=200, default='/admission/')
    secondary_button_text = models.CharField(max_length=50, default='Explore Courses')
    secondary_button_url = models.CharField(max_length=200, default='/courses/')
    sort_order = models.PositiveIntegerField(default=1)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['sort_order', '-created_at']
        verbose_name = 'Home Banner'
        verbose_name_plural = 'Home Banners'

    def __str__(self):
        return self.title


class GeneralEnquiry(models.Model):
    """General contact enquiry form submissions (separate from formal admissions)."""

    STATUS_CHOICES = [
        ('New', 'New'),
        ('Replied', 'Replied'),
        ('Resolved', 'Resolved'),
    ]

    name = models.CharField(max_length=120)
    phone = models.CharField(max_length=30)
    email = models.EmailField(blank=True)
    subject = models.CharField(max_length=150)
    message = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='New')
    staff_notes = models.TextField(blank=True)
    submitted_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-submitted_at']
        verbose_name = 'General Enquiry'
        verbose_name_plural = 'General Enquiries'
        indexes = [models.Index(fields=['status', '-submitted_at'])]

    def __str__(self):
        return f'{self.name} — {self.subject}'


class UpcomingEvent(models.Model):
    """Upcoming academy events, gradings, workshops, and championships."""

    title = models.CharField(max_length=160)
    category = models.CharField(max_length=60, blank=True, default='Academy Event')
    event_date = models.DateField(null=True, blank=True)
    event_time = models.CharField(max_length=80, blank=True)
    location = models.CharField(max_length=160, blank=True)
    description = models.TextField(blank=True)
    image = models.ImageField(upload_to='events/', blank=True, null=True)
    cta_label = models.CharField(max_length=60, blank=True, default='Enquire / Register')
    cta_url = models.CharField(max_length=240, blank=True, default='/admission')
    is_published = models.BooleanField(default=True)
    sort_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['sort_order', 'event_date', '-created_at']
        verbose_name = 'Upcoming Event'
        verbose_name_plural = 'Upcoming Events'

    def __str__(self):
        return self.title


class Testimonial(models.Model):
    """Student / parent quotes for the homepage slider."""

    quote = models.TextField()
    name = models.CharField(max_length=120)
    role = models.CharField(
        max_length=160,
        blank=True,
        default='',
        help_text='e.g. Parent • Kids Karate Batch',
    )
    focus = models.CharField(
        max_length=80,
        blank=True,
        default='',
        help_text='Short tag shown on the card, e.g. Kung-Fu',
    )
    sort_order = models.PositiveIntegerField(default=0)
    is_published = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['sort_order', '-created_at']
        verbose_name = 'Testimonial'
        verbose_name_plural = 'Testimonials'

    def __str__(self):
        return f'{self.name} — {self.focus or "Testimonial"}'


class MerchandiseItem(models.Model):
    """Official academy gear and training equipment for WhatsApp purchase enquiries."""

    CATEGORY_CHOICES = [
        ('Academy T-Shirts', 'Academy T-Shirts'),
        ('Jerseys', 'Jerseys'),
        ('Uniforms (Gi)', 'Karate & Kung-Fu Uniforms (Gi)'),
        ('Protective Guards', 'Protective Guards'),
        ('Training Equipment', 'Training & Safety Equipment'),
        ('Other', 'Other'),
    ]

    name = models.CharField(max_length=160)
    category = models.CharField(max_length=60, choices=CATEGORY_CHOICES, default='Other')
    description = models.TextField(
        blank=True,
        help_text='Specifications, materials, or usage notes.',
    )
    sizes = models.CharField(
        max_length=160,
        blank=True,
        default='',
        help_text='e.g. S, M, L, XL or Kids 120–160 / Adult Free Size',
    )
    image = models.ImageField(
        upload_to='merchandise/',
        blank=True,
        null=True,
        validators=[validate_safe_image],
    )
    price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        blank=True,
        null=True,
        help_text='Optional display price in INR. Leave blank to hide price.',
    )
    price_note = models.CharField(
        max_length=120,
        blank=True,
        default='Price on WhatsApp enquiry',
        help_text='Optional note when no fixed price is set. No online payment.',
    )
    sort_order = models.PositiveIntegerField(default=0)
    is_published = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['sort_order', 'category', 'name']
        verbose_name = 'Merchandise Item'
        verbose_name_plural = 'Merchandise Items'

    def __str__(self):
        return f'{self.name} ({self.category})'


class AcademyBranch(models.Model):
    """Public branch / training center details."""

    name = models.CharField(max_length=120)
    address = models.CharField(max_length=240)
    in_charge = models.CharField(max_length=120, blank=True, default='')
    phone = models.CharField(max_length=40, blank=True, default='')
    map_query = models.CharField(
        max_length=240,
        blank=True,
        default='',
        help_text='Google Maps embed query, e.g. Marad+Kozhikode+Kerala',
    )
    map_url = models.URLField(
        blank=True,
        default='',
        help_text='Directions / place link opened from the website.',
    )
    sort_order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['sort_order', 'name']
        verbose_name = 'Academy Branch'
        verbose_name_plural = 'Academy Branches'

    def __str__(self):
        return self.name
