from decimal import Decimal

import core.validators
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('core', '0003_upcomingevent'),
    ]

    operations = [
        migrations.AddField(
            model_name='sitesettings',
            name='founder_name',
            field=models.CharField(default='Kyoshi Nazar Master', max_length=120),
        ),
        migrations.AddField(
            model_name='sitesettings',
            name='founder_title',
            field=models.CharField(
                blank=True,
                default='8th Dan Black Belt • Chief Kung-Fu Master of Kerala',
                max_length=200,
            ),
        ),
        migrations.AddField(
            model_name='sitesettings',
            name='founder_image',
            field=models.ImageField(
                blank=True,
                null=True,
                upload_to='branding/founder/',
                validators=[core.validators.validate_safe_image],
            ),
        ),
        migrations.AddField(
            model_name='sitesettings',
            name='current_master_name',
            field=models.CharField(blank=True, default='', max_length=120),
        ),
        migrations.AddField(
            model_name='sitesettings',
            name='current_master_title',
            field=models.CharField(
                blank=True,
                default='Director & Chief Instructor',
                max_length=200,
            ),
        ),
        migrations.AddField(
            model_name='sitesettings',
            name='current_master_image',
            field=models.ImageField(
                blank=True,
                null=True,
                upload_to='branding/master/',
                validators=[core.validators.validate_safe_image],
            ),
        ),
        migrations.AddField(
            model_name='sitesettings',
            name='owner_image',
            field=models.ImageField(
                blank=True,
                help_text='Optional owner/academy portrait. Falls back to Current Master image when empty.',
                null=True,
                upload_to='branding/owner/',
                validators=[core.validators.validate_safe_image],
            ),
        ),
        migrations.AddField(
            model_name='sitesettings',
            name='owner_image_pos_x',
            field=models.PositiveSmallIntegerField(
                default=50,
                help_text='Horizontal focal point 0–100 (object-position).',
            ),
        ),
        migrations.AddField(
            model_name='sitesettings',
            name='owner_image_pos_y',
            field=models.PositiveSmallIntegerField(
                default=20,
                help_text='Vertical focal point 0–100 (object-position).',
            ),
        ),
        migrations.AddField(
            model_name='sitesettings',
            name='owner_image_scale',
            field=models.DecimalField(
                decimal_places=2,
                default=Decimal('1.00'),
                help_text='Zoom scale for owner portrait (0.80–2.00).',
                max_digits=4,
            ),
        ),
    ]
