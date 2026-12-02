from rest_framework import serializers

from .models import Agenda, Berita, CaraDonasi, KebutuhanDonasi, Layanan, Pengurus, Pesan, Profil, Tautan


class ProfilSerializer(serializers.ModelSerializer):
    misi_list = serializers.SerializerMethodField()
    angka_penting = serializers.SerializerMethodField()

    class Meta:
        model = Profil
        fields = ["nama", "nama_singkat", "jenis", "organisasi_induk", "tagline", "tentang",
                  "sejarah", "visi", "misi", "misi_list", "alamat", "telepon", "email",
                  "jam_layanan", "gambar_utama", "angka_penting"]

    def get_misi_list(self, obj):
        return [m.strip() for m in obj.misi.splitlines() if m.strip()]

    def get_angka_penting(self, obj):
        return [{"label": getattr(obj, f"angka{i}_label"), "nilai": getattr(obj, f"angka{i}_nilai")}
                for i in (1, 2, 3)]


class PengurusSerializer(serializers.ModelSerializer):
    class Meta:
        model = Pengurus
        fields = ["id", "nama", "jabatan", "periode", "foto", "urutan"]


class LayananSerializer(serializers.ModelSerializer):
    class Meta:
        model = Layanan
        fields = ["id", "nama", "slug", "ringkasan", "deskripsi", "gambar", "urutan"]


class BeritaListSerializer(serializers.ModelSerializer):
    class Meta:
        model = Berita
        fields = ["id", "judul", "slug", "ringkasan", "gambar_sampul", "tanggal_terbit"]


class BeritaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Berita
        fields = ["id", "judul", "slug", "ringkasan", "isi", "gambar_sampul", "tanggal_terbit"]


class BeritaKelolaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Berita
        fields = ["id", "judul", "slug", "ringkasan", "isi", "gambar_sampul",
                  "tanggal_terbit", "status"]
        read_only_fields = ["slug"]
        extra_kwargs = {"gambar_sampul": {"required": False}, "tanggal_terbit": {"required": False}}


class AgendaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Agenda
        fields = ["id", "nama", "waktu_mulai", "tempat", "keterangan"]


class TautanSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tautan
        fields = ["id", "nama", "url", "urutan"]


class KebutuhanDonasiSerializer(serializers.ModelSerializer):
    prioritas_label = serializers.CharField(source="get_prioritas_display", read_only=True)
    persentase = serializers.SerializerMethodField()
    status = serializers.SerializerMethodField()

    class Meta:
        model = KebutuhanDonasi
        fields = ["id", "nama", "deskripsi", "jumlah_dibutuhkan", "jumlah_terpenuhi",
                  "satuan", "prioritas", "prioritas_label", "persentase", "status", "diperbarui"]

    def get_persentase(self, obj):
        return min(100, int(obj.jumlah_terpenuhi / obj.jumlah_dibutuhkan * 100))

    def get_status(self, obj):
        return "terpenuhi" if obj.jumlah_terpenuhi >= obj.jumlah_dibutuhkan else "dibutuhkan"


class CaraDonasiSerializer(serializers.ModelSerializer):
    class Meta:
        model = CaraDonasi
        fields = ["id", "nama", "instruksi", "gambar_qr", "diperbarui"]


class PesanCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Pesan
        fields = ["nama", "email", "subjek", "pesan"]

    def validate_pesan(self, value):
        if len(value.strip()) < 20:
            raise serializers.ValidationError("Pesan minimal 20 karakter.")
        return value.strip()


class PesanKelolaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Pesan
        fields = ["id", "nama", "email", "subjek", "pesan", "waktu_kirim", "sudah_dibaca"]
        read_only_fields = fields
