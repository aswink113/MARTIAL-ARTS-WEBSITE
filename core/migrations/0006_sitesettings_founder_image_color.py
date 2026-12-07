from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('core', '0005_sitesettings_founder_image_framing'),
    ]

    operations = [
        migrations.AddField(
            model_name='sitesettings',
            name='founder_image_saturation',
            field=models.PositiveSmallIntegerField(
                default=100,
                help_text='Colour saturation 0–200 (100 = normal).',
            ),
        ),
        migrations.AddField(
            model_name='sitesettings',
            name='founder_image_intensity',
            field=models.PositiveSmallIntegerField(
                default=100,
                help_text='Brightness / intensity 0–200 (100 = normal).',
            ),
        ),
        migrations.AddField(
            model_name='sitesettings',
            name='founder_image_bw',
            field=models.BooleanField(
                default=False,
                help_text='Display founder portrait in black and white.',
            ),
        ),
    ]
