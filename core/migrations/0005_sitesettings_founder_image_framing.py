from decimal import Decimal

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('core', '0004_sitesettings_leadership_portraits'),
    ]

    operations = [
        migrations.AddField(
            model_name='sitesettings',
            name='founder_image_pos_x',
            field=models.PositiveSmallIntegerField(
                default=50,
                help_text='Horizontal focal point 0–100 (object-position) for founder portrait.',
            ),
        ),
        migrations.AddField(
            model_name='sitesettings',
            name='founder_image_pos_y',
            field=models.PositiveSmallIntegerField(
                default=85,
                help_text='Vertical focal point 0–100 (object-position) for founder portrait.',
            ),
        ),
        migrations.AddField(
            model_name='sitesettings',
            name='founder_image_scale',
            field=models.DecimalField(
                decimal_places=2,
                default=Decimal('1.00'),
                help_text='Zoom scale for founder portrait (0.80–2.00).',
                max_digits=4,
            ),
        ),
    ]
