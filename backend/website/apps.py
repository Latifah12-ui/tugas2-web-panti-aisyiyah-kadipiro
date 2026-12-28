from django.apps import AppConfig


class WebsiteConfig(AppConfig):
    name = "website"
    verbose_name = "Website Panti"

    def ready(self):
        from . import file_cleanup  # noqa: F401
