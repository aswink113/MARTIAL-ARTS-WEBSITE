from django.apps import AppConfig


class CoreConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'core'
    verbose_name = 'Academy Information & General Enquiries'

    def ready(self):
        from django.core.cache import cache
        from django.db.models.signals import post_delete, post_save

        def invalidate_public_cache(**kwargs):
            cache.delete("public_api_payload_v6")

        from achievements.models import Achievement
        from core.models import (
            AcademyBranch,
            Banner,
            MerchandiseItem,
            SiteSettings,
            Testimonial,
            UpcomingEvent,
        )
        from courses.models import Course, Instructor
        from gallery.models import GalleryCategory, GalleryItem
        from timetable.models import ClassSession

        for model in (
            SiteSettings,
            Banner,
            UpcomingEvent,
            Testimonial,
            MerchandiseItem,
            AcademyBranch,
            Course,
            Instructor,
            ClassSession,
            GalleryItem,
            GalleryCategory,
            Achievement,
        ):
            post_save.connect(invalidate_public_cache, sender=model, weak=False)
            post_delete.connect(invalidate_public_cache, sender=model, weak=False)
