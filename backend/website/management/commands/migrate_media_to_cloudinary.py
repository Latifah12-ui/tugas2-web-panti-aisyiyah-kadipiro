from pathlib import Path
from urllib.parse import unquote, urlparse

from django.conf import settings
from django.core.files import File
from django.core.management.base import BaseCommand, CommandError

from website.models import Berita, CaraDonasi, Layanan, Pengurus, Profil


PUBLIC_IMAGE_FIELDS = (
    (Profil, "gambar_utama"),
    (Pengurus, "foto"),
    (Layanan, "gambar"),
    (Berita, "gambar_sampul"),
    (CaraDonasi, "logo_bank"),
    (CaraDonasi, "gambar_qr"),
)


def local_media_name(value):
    """Convert a legacy local path or media URL to a MEDIA_ROOT-relative name."""
    parsed = urlparse(str(value))
    name = unquote(parsed.path if parsed.scheme or parsed.netloc else str(value))
    name = name.lstrip("/")
    if name.startswith("media/"):
        name = name[len("media/"):]
    return name


class Command(BaseCommand):
    help = "Check or migrate public legacy media files to Cloudinary."

    def add_arguments(self, parser):
        parser.add_argument(
            "--apply",
            action="store_true",
            help="Upload matching local files to Cloudinary and update database fields.",
        )

    def handle(self, *args, **options):
        apply_changes = options["apply"]
        if apply_changes and not settings.USE_CLOUDINARY:
            raise CommandError("CLOUDINARY_URL belum diatur; database tidak diubah.")

        media_root = Path(settings.MEDIA_ROOT).resolve()
        entries = []
        missing = []
        already_migrated = 0

        for model, field_name in PUBLIC_IMAGE_FIELDS:
            field = model._meta.get_field(field_name)
            for obj in model.objects.exclude(**{field_name: ""}).iterator():
                image = getattr(obj, field_name)
                stored_name = image.name
                if stored_name.startswith("cloudinary/"):
                    already_migrated += 1
                    continue

                relative_name = local_media_name(stored_name)
                source = (media_root / relative_name).resolve()
                try:
                    source.relative_to(media_root)
                except ValueError:
                    missing.append((model.__name__, obj.pk, stored_name, "path di luar MEDIA_ROOT"))
                    continue

                if not source.is_file():
                    missing.append((model.__name__, obj.pk, stored_name, "file lokal tidak ditemukan"))
                    continue

                entries.append((model, field, obj.pk, stored_name, source))

        self.stdout.write(f"Foto publik yang cocok dengan backend/media: {len(entries)}")
        self.stdout.write(f"Foto yang sudah memakai Cloudinary: {already_migrated}")
        self.stdout.write(f"Foto yang file lokalnya tidak ditemukan: {len(missing)}")
        for model, field, pk, stored_name, source in entries:
            self.stdout.write(f"  {model.__name__} #{pk} {field.name}: {stored_name} -> {source}")
        for model_name, pk, stored_name, reason in missing:
            self.stdout.write(self.style.WARNING(
                f"  TIDAK ADA {model_name} #{pk}: {stored_name} ({reason})"
            ))

        if not apply_changes:
            self.stdout.write(self.style.NOTICE(
                "Mode pemeriksaan saja; tidak ada file yang diunggah dan database tidak berubah."
            ))
            return

        uploaded_names = {}
        migrated = 0
        for model, field, pk, stored_name, source in entries:
            if stored_name not in uploaded_names:
                with source.open("rb") as handle:
                    uploaded_names[stored_name] = field.storage.save(
                        stored_name,
                        File(handle, name=source.name),
                    )
            new_name = uploaded_names[stored_name]
            model.objects.filter(pk=pk).update(**{field.name: new_name})
            migrated += 1

        self.stdout.write(self.style.SUCCESS(
            f"Berhasil memperbarui {migrated} field gambar publik di database."
        ))
