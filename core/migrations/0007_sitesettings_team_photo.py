from django.db import migrations, models
import core.validators


class Migration(migrations.Migration):

    dependencies = [
        ('core', '0006_sitesettings_founder_image_color'),
    ]

    operations = [
        migrations.AddField(
            model_name='sitesettings',
            name='team_image',
            field=models.ImageField(
                blank=True,
                help_text='Group / coaching team photo shown on the About page.',
                null=True,
                upload_to='branding/team/',
                validators=[core.validators.validate_safe_image],
            ),
        ),
        migrations.AddField(
            model_name='sitesettings',
            name='team_slogan',
            field=models.CharField(
                blank=True,
                default='One dojo. One family. Discipline that lasts a lifetime.',
                help_text='Short slogan shown under the team photo on the About page.',
                max_length=220,
            ),
        ),
    ]
