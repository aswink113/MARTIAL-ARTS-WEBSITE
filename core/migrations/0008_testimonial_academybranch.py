from django.db import migrations, models


def seed_defaults(apps, schema_editor):
    Testimonial = apps.get_model('core', 'Testimonial')
    AcademyBranch = apps.get_model('core', 'AcademyBranch')

    if not Testimonial.objects.exists():
        Testimonial.objects.bulk_create([
            Testimonial(
                quote='My son gained discipline, confidence, and real respect on the mat. Green Track feels like a second home for our family.',
                name='Anitha R.',
                role='Parent • Kids Karate Batch',
                focus='Kids Karate',
                sort_order=1,
                is_published=True,
            ),
            Testimonial(
                quote='The Kung-Fu training is serious but welcoming. In a few months my stamina, focus, and self-defense skills completely changed.',
                name='Rahul M.',
                role='Student • Adult Kung-Fu',
                focus='Kung-Fu',
                sort_order=2,
                is_published=True,
            ),
            Testimonial(
                quote='As a working professional, the evening classes keep me sharp. The coaches push hard and still care about every student.',
                name='Priya S.',
                role='Student • Boxing & Conditioning',
                focus='Boxing',
                sort_order=3,
                is_published=True,
            ),
            Testimonial(
                quote='Belt grading day was unforgettable. Clear teaching, strong values, and a dojo culture that builds character.',
                name='Vishnu K.',
                role='Student • Black Belt Candidate',
                focus='Karate',
                sort_order=4,
                is_published=True,
            ),
        ])

    if not AcademyBranch.objects.exists():
        AcademyBranch.objects.bulk_create([
            AcademyBranch(
                name='Areekkad Branch',
                address='Main Road, Areekkad, Kozhikode',
                in_charge='SEN. NIJISHA RAHMA NAZAR',
                phone='8547373735',
                map_query='Green+Track+Martial+Arts+Areekkad+Kozhikode',
                map_url='https://www.google.com/maps/place/GREEN+TRACK+Kung-fu+Of+Karate/@11.2130988,75.8022759,17z',
                sort_order=1,
                is_active=True,
            ),
            AcademyBranch(
                name='Thiruvannur Branch',
                address='Cotton Mill Road, Thiruvannur, Kozhikode',
                in_charge='SEP. PREJEESH',
                phone='9349810003',
                map_query='Cotton+Mill+Road+Thiruvannur+Kozhikode',
                map_url='https://www.google.com/maps/search/?api=1&query=Cotton+Mill+Road+Thiruvannur+Kozhikode',
                sort_order=2,
                is_active=True,
            ),
            AcademyBranch(
                name='Marad Branch',
                address='Main Road, Marad, Kozhikode',
                in_charge='SEN. SIJESH',
                phone='8606513104',
                map_query='Marad+Kozhikode+Kerala',
                map_url='https://www.google.com/maps/search/?api=1&query=Marad+Kozhikode+Kerala',
                sort_order=3,
                is_active=True,
            ),
        ])


def unseed_defaults(apps, schema_editor):
    pass


class Migration(migrations.Migration):

    dependencies = [
        ('core', '0007_sitesettings_team_photo'),
    ]

    operations = [
        migrations.CreateModel(
            name='Testimonial',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('quote', models.TextField()),
                ('name', models.CharField(max_length=120)),
                ('role', models.CharField(blank=True, default='', help_text='e.g. Parent • Kids Karate Batch', max_length=160)),
                ('focus', models.CharField(blank=True, default='', help_text='Short tag shown on the card, e.g. Kung-Fu', max_length=80)),
                ('sort_order', models.PositiveIntegerField(default=0)),
                ('is_published', models.BooleanField(default=True)),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('updated_at', models.DateTimeField(auto_now=True)),
            ],
            options={
                'verbose_name': 'Testimonial',
                'verbose_name_plural': 'Testimonials',
                'ordering': ['sort_order', '-created_at'],
            },
        ),
        migrations.CreateModel(
            name='AcademyBranch',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('name', models.CharField(max_length=120)),
                ('address', models.CharField(max_length=240)),
                ('in_charge', models.CharField(blank=True, default='', max_length=120)),
                ('phone', models.CharField(blank=True, default='', max_length=40)),
                ('map_query', models.CharField(blank=True, default='', help_text='Google Maps embed query, e.g. Marad+Kozhikode+Kerala', max_length=240)),
                ('map_url', models.URLField(blank=True, default='', help_text='Directions / place link opened from the website.')),
                ('sort_order', models.PositiveIntegerField(default=0)),
                ('is_active', models.BooleanField(default=True)),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('updated_at', models.DateTimeField(auto_now=True)),
            ],
            options={
                'verbose_name': 'Academy Branch',
                'verbose_name_plural': 'Academy Branches',
                'ordering': ['sort_order', 'name'],
            },
        ),
        migrations.RunPython(seed_defaults, unseed_defaults),
    ]
