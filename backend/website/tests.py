from datetime import timedelta
from io import BytesIO
import os
import tempfile
from unittest.mock import Mock

from django.contrib import admin
from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import RequestFactory, SimpleTestCase, TransactionTestCase, override_settings
from django.utils import timezone
from PIL import Image
from rest_framework.test import APITestCase
from rest_framework_simplejwt.tokens import RefreshToken

from .models import (Agenda, Berita, CaraDonasi, KonfirmasiDonasi, KebutuhanDonasi,
                     Layanan, Pengurus, Pesan, Profil, Tautan)

User = get_user_model()


class AdminPresentationTests(SimpleTestCase):
    def test_admin_login_uses_site_branding_and_custom_styles(self):
        response = self.client.get("/admin/login/")

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Panti Asuhan Yatim Putri Aisyiyah II")
        self.assertContains(response, "Admin Panti Aisyiyah")
        self.assertContains(response, "website/admin.css")


class AdminDeletionPermissionTests(SimpleTestCase):
    def setUp(self):
        self.request = RequestFactory().get("/")
        self.request.user = User(is_active=True, is_staff=True, is_superuser=True)

    def test_profile_and_content_can_be_deleted_but_user_accounts_cannot(self):
        self.assertTrue(admin.site.get_model_admin(Profil).has_delete_permission(self.request))
        self.assertFalse(admin.site.get_model_admin(User).has_delete_permission(self.request))

    def test_selected_content_can_be_deleted(self):
        for model in (
            Profil, Berita, Agenda, Layanan, Pengurus, Tautan,
            KebutuhanDonasi, CaraDonasi, KonfirmasiDonasi, Pesan,
        ):
            with self.subTest(model=model.__name__):
                self.assertTrue(admin.site.get_model_admin(model).has_delete_permission(self.request))

    def test_content_list_views_include_permission_checked_delete_links(self):
        for model in (Profil, Berita, Layanan, Pengurus, Agenda, Pesan, Tautan):
            with self.subTest(model=model.__name__):
                model_admin = admin.site.get_model_admin(model)
                self.assertEqual(model_admin.get_list_display(self.request)[-1].__name__, "delete_link")


def make_profil():
    return Profil.objects.create(
        nama="Panti Asuhan Aisyiyah (uji)", nama_singkat="Panti Uji", organisasi_induk="PDA Uji",
        tentang="t", sejarah="s", visi="v", misi="satu\ndua", alamat="a",
        angka1_label="A", angka1_nilai="1", angka2_label="B", angka2_nilai="2",
        angka3_label="C", angka3_nilai="3")


def make_image_upload(width=2, height=2):
    buffer = BytesIO()
    pixels = os.urandom(width * height * 3)
    Image.frombytes("RGB", (width, height), pixels).save(buffer, format="PNG", compress_level=0)
    return SimpleUploadedFile("bukti.png", buffer.getvalue(), content_type="image/png")


class MediaFileCleanupTests(TransactionTestCase):
    def setUp(self):
        self.field = Layanan._meta.get_field("gambar")
        self.original_storage = self.field.storage
        self.storage = Mock()
        self.field.storage = self.storage

    def tearDown(self):
        self.field.storage = self.original_storage
        super().tearDown()

    def make_layanan_with_image(self, nama, filename):
        return Layanan.objects.create(
            nama=nama,
            ringkasan="uji",
            deskripsi="uji",
            gambar=f"layanan/{filename}",
        )

    def test_deleting_content_removes_image_after_database_delete(self):
        layanan = self.make_layanan_with_image("Layanan hapus", "hapus.png")
        filename = layanan.gambar.name

        layanan.delete()

        self.assertFalse(Layanan.objects.filter(pk=layanan.pk).exists())
        self.storage.delete.assert_called_once_with(filename)

    def test_replacing_image_removes_old_file_after_save(self):
        layanan = self.make_layanan_with_image("Layanan ganti", "lama.png")
        old_filename = layanan.gambar.name

        layanan.gambar = "layanan/baru.png"
        layanan.save(update_fields=("gambar",))

        self.assertNotEqual(layanan.gambar.name, old_filename)
        self.storage.delete.assert_called_once_with(old_filename)

    def test_shared_image_remains_until_last_record_is_deleted_in_bulk(self):
        first = self.make_layanan_with_image("Layanan pertama", "bersama.png")
        filename = first.gambar.name
        second = Layanan.objects.create(
            nama="Layanan kedua", ringkasan="uji", deskripsi="uji", gambar=filename
        )

        Layanan.objects.filter(pk=first.pk).delete()
        self.storage.delete.assert_not_called()

        Layanan.objects.filter(pk=second.pk).delete()
        self.storage.delete.assert_called_once_with(filename)

    def test_storage_delete_failure_does_not_fail_record_delete(self):
        layanan = self.make_layanan_with_image("Layanan storage gagal", "hilang.png")
        self.storage.delete.side_effect = OSError("simulated missing or unavailable file")

        with self.assertLogs("website.file_cleanup", level="ERROR"):
            layanan.delete()

        self.assertFalse(Layanan.objects.filter(pk=layanan.pk).exists())


def auth(client, user):
    token = RefreshToken.for_user(user).access_token
    client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")


class PublicApiTests(APITestCase):
    def setUp(self):
        cache.clear()
        make_profil()

    def test_root_redirects_to_api_docs(self):
        response = self.client.get("/")
        self.assertEqual(response.status_code, 302)
        self.assertEqual(response["Location"], "/api/docs/")

    def test_endpoint_publik_200(self):
        for name in ["profil", "pengurus-list", "layanan-list", "berita-list", "agenda-list",
                     "tautan-list", "kebutuhan-donasi-list", "cara-donasi-list"]:
            r = self.client.get(f"/api/{name.replace('-list', '')}/")
            self.assertEqual(r.status_code, 200, name)

    def test_kebutuhan_donasi_hanya_tampil_setelah_dipublikasikan(self):
        KebutuhanDonasi.objects.create(
            nama="Kebutuhan terverifikasi", jumlah_dibutuhkan="10", jumlah_terpenuhi="3",
            satuan="paket", ditampilkan=True,
        )
        KebutuhanDonasi.objects.create(
            nama="Kebutuhan tersembunyi", jumlah_dibutuhkan="5", satuan="unit",
        )

        response = self.client.get("/api/kebutuhan-donasi/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["nama"], "Kebutuhan terverifikasi")
        self.assertEqual(response.data[0]["persentase"], 30)

    def test_cara_donasi_hanya_tampil_setelah_diaktifkan(self):
        CaraDonasi.objects.create(nama="Kanal resmi", instruksi="Instruksi resmi", aktif=True)
        CaraDonasi.objects.create(nama="Kanal belum diverifikasi", instruksi="Jangan tampil")

        response = self.client.get("/api/cara-donasi/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual([item["nama"] for item in response.data], ["Kanal resmi"])
        self.assertIn("nomor_rekening", response.data[0])
        self.assertIn("logo_bank", response.data[0])

    def test_berita_draf_dan_masa_depan_tidak_muncul(self):
        Berita.objects.create(judul="Terbit", ringkasan="r", isi="i", status="terbit",
                              tanggal_terbit=timezone.now() - timedelta(days=1))
        Berita.objects.create(judul="Draf", ringkasan="r", isi="i", status="draf")
        Berita.objects.create(judul="Masa Depan", ringkasan="r", isi="i", status="terbit",
                              tanggal_terbit=timezone.now() + timedelta(days=3))
        r = self.client.get("/api/berita/")
        self.assertEqual([b["judul"] for b in r.data["results"]], ["Terbit"])
        self.assertEqual(self.client.get("/api/berita/draf/").status_code, 404)
        self.assertEqual(self.client.get("/api/berita/masa-depan/").status_code, 404)

    def test_slug_unik_untuk_judul_sama(self):
        a = Berita.objects.create(judul="Sama", ringkasan="r", isi="i")
        b = Berita.objects.create(judul="Sama", ringkasan="r", isi="i")
        self.assertNotEqual(a.slug, b.slug)

    def test_filter_agenda(self):
        Agenda.objects.create(nama="Nanti", waktu_mulai=timezone.now() + timedelta(days=2), tempat="x")
        Agenda.objects.create(nama="Lalu", waktu_mulai=timezone.now() - timedelta(days=2), tempat="x")
        self.assertEqual(self.client.get("/api/agenda/?waktu=akan-datang").data[0]["nama"], "Nanti")
        self.assertEqual(self.client.get("/api/agenda/?waktu=selesai").data[0]["nama"], "Lalu")

    def test_pesan_valid_201(self):
        r = self.client.post("/api/pesan/", {"nama": "Budi", "email": "b@x.id", "subjek": "Halo",
                                              "pesan": "Pesan ini cukup panjang untuk lolos."})
        self.assertEqual(r.status_code, 201)

    def test_pesan_throttled_after_five_requests(self):
        payload = {"nama": "Budi", "email": "b@x.id", "subjek": "Halo",
                   "pesan": "Pesan ini cukup panjang untuk lolos."}
        for _ in range(5):
            self.assertEqual(self.client.post("/api/pesan/", payload).status_code, 201)
        self.assertEqual(self.client.post("/api/pesan/", payload).status_code, 429)

    def test_pesan_tidak_valid_400(self):
        r = self.client.post("/api/pesan/", {"nama": "Budi", "email": "salah", "subjek": "Halo", "pesan": "pendek"})
        self.assertEqual(r.status_code, 400)
        self.assertIn("pesan", r.data)
        self.assertIn("email", r.data)


class KelolaTests(APITestCase):
    payload = {"judul": "Berita Baru", "ringkasan": "r", "isi": "i", "status": "terbit"}

    def test_tanpa_token_401(self):
        self.assertEqual(self.client.get("/api/kelola/berita/").status_code, 401)

    def test_non_staf_403(self):
        auth(self.client, User.objects.create_user("biasa", password="x"))
        self.assertEqual(self.client.post("/api/kelola/berita/", self.payload).status_code, 403)

    def test_staf_buat_berita_201(self):
        auth(self.client, User.objects.create_user("staf", password="x", is_staff=True))
        r = self.client.post("/api/kelola/berita/", self.payload)
        self.assertEqual(r.status_code, 201)
        self.assertEqual(r.data["slug"], "berita-baru")

    def test_staf_dapat_menghapus_pesan(self):
        user = User.objects.create_user("staf", password="x", is_staff=True)
        pesan = Pesan.objects.create(nama="Budi", email="budi@example.com", subjek="Halo", pesan="Pesan masuk")
        auth(self.client, user)

        response = self.client.delete(f"/api/kelola/pesan/{pesan.pk}/")

        self.assertEqual(response.status_code, 204)
        self.assertFalse(Pesan.objects.filter(pk=pesan.pk).exists())

    def test_non_staf_tidak_dapat_menghapus_pesan(self):
        user = User.objects.create_user("biasa", password="x")
        pesan = Pesan.objects.create(nama="Budi", email="budi@example.com", subjek="Halo", pesan="Pesan masuk")
        auth(self.client, user)

        response = self.client.delete(f"/api/kelola/pesan/{pesan.pk}/")

        self.assertEqual(response.status_code, 403)
        self.assertTrue(Pesan.objects.filter(pk=pesan.pk).exists())


class KonfirmasiDonasiApiTests(APITestCase):
    def setUp(self):
        cache.clear()
        self.media_dir = tempfile.TemporaryDirectory()
        self.addCleanup(self.media_dir.cleanup)
        media_settings = override_settings(MEDIA_ROOT=self.media_dir.name)
        media_settings.enable()
        self.addCleanup(media_settings.disable)

    def payload(self):
        return {
            "nama": "Donatur Uji",
            "email": "donatur@example.com",
            "no_hp": "",
            "nominal": "50000",
            "metode": "qris",
            "bukti": make_image_upload(),
            "pesan": "Semoga bermanfaat.",
        }

    def test_konfirmasi_multipart_disimpan_tanpa_mengembalikan_data_pribadi(self):
        response = self.client.post("/api/konfirmasi-donasi/", self.payload(), format="multipart")

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data, {"detail": "Konfirmasi donasi diterima."})
        konfirmasi = KonfirmasiDonasi.objects.get()
        self.assertEqual(konfirmasi.nominal, 50000)
        self.assertEqual(konfirmasi.status, "menunggu")
        self.assertTrue(konfirmasi.bukti.name.endswith(".png"))

    def test_konfirmasi_menolak_email_dan_nominal_tidak_valid(self):
        payload = self.payload()
        payload["email"] = "alamat-salah"
        payload["nominal"] = "9999"

        response = self.client.post("/api/konfirmasi-donasi/", payload, format="multipart")

        self.assertEqual(response.status_code, 400)
        self.assertIn("email", response.data)
        self.assertIn("nominal", response.data)

    def test_konfirmasi_menolak_file_bukan_jpg_atau_png(self):
        payload = self.payload()
        payload["bukti"] = SimpleUploadedFile("bukti.gif", b"not an image", content_type="image/gif")

        response = self.client.post("/api/konfirmasi-donasi/", payload, format="multipart")

        self.assertEqual(response.status_code, 400)
        self.assertIn("bukti", response.data)

    def test_konfirmasi_menolak_file_di_atas_lima_mb(self):
        payload = self.payload()
        payload["bukti"] = make_image_upload(width=1360, height=1360)

        self.assertGreater(payload["bukti"].size, 5 * 1024 * 1024)
        response = self.client.post("/api/konfirmasi-donasi/", payload, format="multipart")

        self.assertEqual(response.status_code, 400)
        self.assertIn("bukti", response.data)

    def test_konfirmasi_dibatasi_sepuluh_kali_per_jam(self):
        for _ in range(10):
            self.assertEqual(
                self.client.post("/api/konfirmasi-donasi/", self.payload(), format="multipart").status_code,
                201,
            )

        response = self.client.post("/api/konfirmasi-donasi/", self.payload(), format="multipart")

        self.assertEqual(response.status_code, 429)
