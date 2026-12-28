"""Sinkronkan konten awal dari seed/data.json dan seed/images/.

Data harus bersumber dan mendapat izin pengurus. Jangan memasukkan data pribadi
atau foto anak asuh yang wajahnya dapat dikenali.
"""
import json
from pathlib import Path

from django.conf import settings
from django.core.files import File
from django.core.management.base import BaseCommand, CommandError
from django.utils.dateparse import parse_datetime

from website.models import Agenda, Berita, CaraDonasi, Layanan, Pengurus, Profil, Tautan

SEED_DIR = Path(settings.BASE_DIR) / "seed"


def attach(instance, field, filename):
    if not filename:
        return
    current = getattr(instance, field).name
    if current and Path(current).name == filename:
        return
    path = SEED_DIR / "images" / filename
    if not path.is_file():
        raise CommandError(f"Gambar seed tidak ditemukan: seed/images/{filename}")
    with path.open("rb") as image:
        getattr(instance, field).save(filename, File(image), save=True)


class Command(BaseCommand):
    help = "Sinkronkan data awal; aman dijalankan berulang kali saat container mulai"

    def handle(self, *args, **options):
        source = SEED_DIR / "data.json"
        if not source.is_file():
            raise CommandError("seed/data.json tidak ditemukan.")
        data = json.loads(source.read_text(encoding="utf-8"))

        profile_data = dict(data["profil"])
        numbers = profile_data.pop("angka_penting", [])
        for index, item in enumerate(numbers, start=1):
            profile_data[f"angka{index}_label"] = item["label"]
            profile_data[f"angka{index}_nilai"] = item["nilai"]
        hero = profile_data.pop("gambar_utama", "")
        profile, _ = Profil.objects.get_or_create(defaults=profile_data)
        for field, value in profile_data.items():
            setattr(profile, field, value)
        profile.save()
        attach(profile, "gambar_utama", hero)

        for index, source_row in enumerate(data.get("pengurus", [])):
            row = dict(source_row)
            photo = row.pop("foto", "")
            person, _ = Pengurus.objects.update_or_create(
                nama=row["nama"], jabatan=row["jabatan"],
                defaults={**row, "urutan": index},
            )
            attach(person, "foto", photo)

        for index, source_row in enumerate(data.get("layanan", [])):
            row = dict(source_row)
            image = row.pop("gambar", "")
            service, _ = Layanan.objects.update_or_create(
                nama=row["nama"], defaults={**row, "urutan": index}
            )
            attach(service, "gambar", image)

        for source_row in data.get("berita", []):
            row = dict(source_row)
            cover = row.pop("gambar_sampul", "")
            row["tanggal_terbit"] = parse_datetime(row["tanggal_terbit"])
            news, _ = Berita.objects.update_or_create(
                judul=row["judul"], defaults={**row, "status": Berita.Status.TERBIT}
            )
            attach(news, "gambar_sampul", cover)

        for source_row in data.get("agenda", []):
            row = dict(source_row)
            start = parse_datetime(row["waktu_mulai"])
            Agenda.objects.update_or_create(
                nama=row["nama"], waktu_mulai=start,
                defaults={"tempat": row["tempat"], "keterangan": row.get("keterangan", "")},
            )

        for index, source_row in enumerate(data.get("cara_donasi", [])):
            row = dict(source_row)
            logo = row.pop("logo_bank", "")
            qr_image = row.pop("gambar_qr", "")
            method, _ = CaraDonasi.objects.update_or_create(
                nama=row["nama"], defaults={**row, "urutan": index}
            )
            attach(method, "logo_bank", logo)
            attach(method, "gambar_qr", qr_image)

        for index, row in enumerate(data.get("tautan", [])):
            Tautan.objects.update_or_create(
                url=row["url"], defaults={"nama": row["nama"], "urutan": index}
            )

        self.stdout.write(self.style.SUCCESS("Seed data dan gambar berhasil disinkronkan."))
