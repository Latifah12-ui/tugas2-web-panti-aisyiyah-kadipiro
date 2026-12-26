"""Mengisi database kosong dari seed/data.json (+ gambar di seed/images/).

Isi data.json HANYA dengan data riil yang bersumber dan diizinkan pengurus.
Data yang belum ada: tulis "belum tersedia" atau biarkan list kosong. Jangan mengarang.
Jangan masukkan foto anak asuh yang wajahnya dapat dikenali atau data anak asuh.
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
    if not path.exists():
        return
    with path.open("rb") as fh:
        getattr(instance, field).save(filename, File(fh), save=True)


class Command(BaseCommand):
    help = "Isi data riil Panti Asuhan Aisyiyah dari seed/data.json"

    def handle(self, *args, **opts):
        src = SEED_DIR / "data.json"
        if not src.exists():
            raise CommandError("seed/data.json tidak ditemukan.")
        data = json.loads(src.read_text(encoding="utf-8"))

        if Profil.objects.exists():
            profil = Profil.objects.first()
            p = dict(data["profil"])
            angka = p.pop("angka_penting", [])
            for i, a in enumerate(angka, start=1):
                p[f"angka{i}_label"], p[f"angka{i}_nilai"] = a["label"], a["nilai"]
            hero = p.pop("gambar_utama", "")
            for field, value in p.items():
                setattr(profil, field, value)
            profil.save()
            attach(profil, "gambar_utama", hero)
            pengurus_by_jabatan = {}
            for row in data.get("pengurus", []):
                pengurus_by_jabatan.setdefault(row["jabatan"], []).append(row)

            for jabatan, rows in pengurus_by_jabatan.items():
                existing = list(Pengurus.objects.filter(jabatan=jabatan).order_by("urutan", "id"))
                for index, row in enumerate(rows):
                    if index < len(existing):
                        obj = existing[index]
                        obj.nama = row["nama"]
                        obj.periode = row["periode"]
                        obj.urutan = sum(len(values) for values in list(pengurus_by_jabatan.values())[:list(pengurus_by_jabatan).index(jabatan)]) + index
                        obj.save(update_fields=["nama", "periode", "urutan"])
                        attach(obj, "foto", row.get("foto", ""))
                    else:
                        urutan = sum(len(values) for values in list(pengurus_by_jabatan.values())[:list(pengurus_by_jabatan).index(jabatan)]) + index
                        obj = Pengurus.objects.create(
                            nama=row["nama"], jabatan=row["jabatan"],
                            periode=row["periode"], urutan=urutan,
                        )
                        attach(obj, "foto", row.get("foto", ""))
            for i, row in enumerate(data.get("layanan", [])):
                obj, _ = Layanan.objects.update_or_create(
                    nama=row["nama"],
                    defaults={
                        "ringkasan": row["ringkasan"],
                        "deskripsi": row["deskripsi"],
                        "urutan": i,
                    },
                )
                attach(obj, "gambar", row.get("gambar", ""))
            for row in data.get("berita", []):
                values = dict(row)
                cover = values.pop("gambar_sampul", "")
                values["tanggal_terbit"] = parse_datetime(values["tanggal_terbit"])
                obj, _ = Berita.objects.update_or_create(
                    judul=values["judul"], defaults={**values, "status": Berita.Status.TERBIT}
                )
                attach(obj, "gambar_sampul", cover)
            for row in data.get("agenda", []):
                waktu = parse_datetime(row["waktu_mulai"])
                Agenda.objects.update_or_create(
                    nama=row["nama"], waktu_mulai=waktu,
                    defaults={"tempat": row["tempat"], "keterangan": row.get("keterangan", "")},
                )
            for i, row in enumerate(data.get("cara_donasi", [])):
                CaraDonasi.objects.update_or_create(
                    nama=row["nama"],
                    defaults={
                        "instruksi": row["instruksi"], "nama_bank": row["nama_bank"],
                        "nomor_rekening": row["nomor_rekening"], "atas_nama": row["atas_nama"],
                        "aktif": row.get("aktif", False), "urutan": i,
                    },
                )
            for i, row in enumerate(data.get("tautan", [])):
                Tautan.objects.update_or_create(
                    url=row["url"], defaults={"nama": row["nama"], "urutan": i}
                )
            self.stdout.write(self.style.SUCCESS("Profil, pengurus, layanan, dan tautan resmi disinkronkan."))
            return

        p = data["profil"]
        angka = p.pop("angka_penting")
        for i, a in enumerate(angka, start=1):
            p[f"angka{i}_label"], p[f"angka{i}_nilai"] = a["label"], a["nilai"]
        hero = p.pop("gambar_utama", "")
        profil = Profil.objects.create(**p)
        attach(profil, "gambar_utama", hero)

        for i, row in enumerate(data.get("pengurus", [])):
            foto = row.pop("foto", "")
            obj = Pengurus.objects.create(urutan=i, **row)
            attach(obj, "foto", foto)
        for i, row in enumerate(data.get("layanan", [])):
            gambar = row.pop("gambar", "")
            obj = Layanan.objects.create(urutan=i, **row)
            attach(obj, "gambar", gambar)
        for row in data.get("berita", []):
            cover = row.pop("gambar_sampul", "")
            row["tanggal_terbit"] = parse_datetime(row["tanggal_terbit"])
            obj = Berita.objects.create(status="terbit", **row)
            attach(obj, "gambar_sampul", cover)
        for row in data.get("agenda", []):
            row["waktu_mulai"] = parse_datetime(row["waktu_mulai"])
            Agenda.objects.create(**row)
        for i, row in enumerate(data.get("tautan", [])):
            Tautan.objects.create(urutan=i, **row)
        for i, row in enumerate(data.get("cara_donasi", [])):
            CaraDonasi.objects.create(urutan=i, **row)
        self.stdout.write(self.style.SUCCESS("Seed selesai."))
