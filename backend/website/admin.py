from django.contrib import admin
from django.contrib.auth import get_user_model
from django.contrib.auth.admin import UserAdmin as DjangoUserAdmin

from .models import (Agenda, Berita, CaraDonasi, KonfirmasiDonasi, KebutuhanDonasi,
                     Layanan, Pengurus, Pesan, Profil, Tautan)

admin.site.site_header = "Panti Asuhan Yatim Putri Aisyiyah II"
admin.site.site_title = "Admin Panti Aisyiyah"
admin.site.index_title = "Kelola konten website"

User = get_user_model()
admin.site.unregister(User)


@admin.register(User)
class ProtectedUserAdmin(DjangoUserAdmin):
    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Profil)
class ProfilAdmin(admin.ModelAdmin):
    list_display = ("nama", "jenis", "organisasi_induk", "telepon")

    def has_add_permission(self, request):
        return not Profil.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Pengurus)
class PengurusAdmin(admin.ModelAdmin):
    list_display = ("nama", "jabatan", "periode", "urutan")
    search_fields = ("nama", "jabatan")
    list_filter = ("periode",)


@admin.register(Layanan)
class LayananAdmin(admin.ModelAdmin):
    list_display = ("nama", "slug", "urutan")
    search_fields = ("nama", "ringkasan")
    prepopulated_fields = {"slug": ("nama",)}


@admin.register(Berita)
class BeritaAdmin(admin.ModelAdmin):
    list_display = ("judul", "status", "tanggal_terbit")
    list_filter = ("status",)
    search_fields = ("judul", "isi")
    prepopulated_fields = {"slug": ("judul",)}
    date_hierarchy = "tanggal_terbit"


@admin.register(Agenda)
class AgendaAdmin(admin.ModelAdmin):
    list_display = ("nama", "waktu_mulai", "tempat")
    search_fields = ("nama", "tempat")
    date_hierarchy = "waktu_mulai"


@admin.register(Pesan)
class PesanAdmin(admin.ModelAdmin):
    list_display = ("subjek", "nama", "email", "waktu_kirim", "sudah_dibaca")
    list_filter = ("sudah_dibaca",)
    search_fields = ("nama", "email", "subjek")

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False


@admin.register(Tautan)
class TautanAdmin(admin.ModelAdmin):
    list_display = ("nama", "url", "urutan")


@admin.register(KebutuhanDonasi)
class KebutuhanDonasiAdmin(admin.ModelAdmin):
    list_display = ("nama", "jumlah_dibutuhkan", "jumlah_terpenuhi", "satuan", "prioritas", "ditampilkan")
    list_filter = ("ditampilkan", "prioritas")
    search_fields = ("nama", "deskripsi")
    readonly_fields = ("diperbarui",)
    fieldsets = (
        ("Kebutuhan", {"fields": ("nama", "deskripsi", "prioritas")}),
        ("Progres", {"fields": ("jumlah_dibutuhkan", "jumlah_terpenuhi", "satuan")}),
        ("Publikasi", {"fields": ("urutan", "ditampilkan", "diperbarui")}),
    )


@admin.register(CaraDonasi)
class CaraDonasiAdmin(admin.ModelAdmin):
    list_display = ("nama", "nama_bank", "aktif", "urutan", "diperbarui")
    list_filter = ("aktif",)
    search_fields = ("nama", "nama_bank", "nomor_rekening", "atas_nama", "instruksi")
    readonly_fields = ("diperbarui",)
    fields = ("nama", "instruksi", "nama_bank", "nomor_rekening", "atas_nama",
              "logo_bank", "gambar_qr", "urutan", "aktif", "diperbarui")


@admin.register(KonfirmasiDonasi)
class KonfirmasiDonasiAdmin(admin.ModelAdmin):
    list_display = ("nama", "email", "nominal", "metode", "status", "dibuat")
    list_filter = ("status", "metode", "dibuat")
    search_fields = ("nama", "email")
    readonly_fields = ("nama", "email", "no_hp", "nominal", "metode",
                       "cara_donasi", "bukti", "pesan", "dibuat")
    fields = (*readonly_fields, "status")

    def has_add_permission(self, request):
        return False
