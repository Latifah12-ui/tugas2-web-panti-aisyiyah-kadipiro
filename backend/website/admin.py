from django.contrib import admin
from django.contrib.admin.utils import quote
from django.contrib.auth import get_user_model
from django.contrib.auth.admin import UserAdmin as DjangoUserAdmin
from django.urls import reverse
from django.utils.html import format_html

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


class ContentModelAdmin(admin.ModelAdmin):
    """Adds a permission-checked row link to Django's confirmed delete view."""

    def get_list_display(self, request):
        display = list(super().get_list_display(request))
        if not self.has_delete_permission(request):
            return display

        opts = self.model._meta

        def delete_link(obj):
            if not self.has_delete_permission(request, obj):
                return "—"
            url = reverse(
                f"admin:{opts.app_label}_{opts.model_name}_delete",
                args=(quote(obj.pk),),
            )
            return format_html('<a class="deletelink" href="{}">Hapus</a>', url)

        delete_link.__name__ = "delete_link"
        delete_link.short_description = "Aksi"
        display.append(delete_link)
        return display


@admin.register(Profil)
class ProfilAdmin(ContentModelAdmin):
    list_display = ("nama", "jenis", "organisasi_induk", "telepon")

    def has_add_permission(self, request):
        return not Profil.objects.exists()


@admin.register(Pengurus)
class PengurusAdmin(ContentModelAdmin):
    list_display = ("nama", "jabatan", "periode", "urutan")
    search_fields = ("nama", "jabatan")
    list_filter = ("periode",)


@admin.register(Layanan)
class LayananAdmin(ContentModelAdmin):
    list_display = ("nama", "slug", "urutan")
    search_fields = ("nama", "ringkasan")
    prepopulated_fields = {"slug": ("nama",)}


@admin.register(Berita)
class BeritaAdmin(ContentModelAdmin):
    list_display = ("judul", "status", "tanggal_terbit")
    list_filter = ("status",)
    search_fields = ("judul", "isi")
    prepopulated_fields = {"slug": ("judul",)}
    date_hierarchy = "tanggal_terbit"


@admin.register(Agenda)
class AgendaAdmin(ContentModelAdmin):
    list_display = ("nama", "waktu_mulai", "tempat")
    search_fields = ("nama", "tempat")
    date_hierarchy = "waktu_mulai"


@admin.register(Pesan)
class PesanAdmin(ContentModelAdmin):
    list_display = ("subjek", "nama", "email", "waktu_kirim", "sudah_dibaca")
    list_filter = ("sudah_dibaca",)
    search_fields = ("nama", "email", "subjek")

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False


@admin.register(Tautan)
class TautanAdmin(ContentModelAdmin):
    list_display = ("nama", "url", "urutan")


@admin.register(KebutuhanDonasi)
class KebutuhanDonasiAdmin(ContentModelAdmin):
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
class CaraDonasiAdmin(ContentModelAdmin):
    list_display = ("nama", "nama_bank", "aktif", "urutan", "diperbarui")
    list_filter = ("aktif",)
    search_fields = ("nama", "nama_bank", "nomor_rekening", "atas_nama", "instruksi")
    readonly_fields = ("diperbarui",)
    fields = ("nama", "instruksi", "nama_bank", "nomor_rekening", "atas_nama",
              "logo_bank", "gambar_qr", "urutan", "aktif", "diperbarui")


@admin.register(KonfirmasiDonasi)
class KonfirmasiDonasiAdmin(ContentModelAdmin):
    list_display = ("nama", "email", "nominal", "metode", "status", "dibuat")
    list_filter = ("status", "metode", "dibuat")
    search_fields = ("nama", "email")
    readonly_fields = ("nama", "email", "no_hp", "nominal", "metode",
                       "cara_donasi", "bukti", "pesan", "dibuat")
    fields = (*readonly_fields, "status")

    def has_add_permission(self, request):
        return False
