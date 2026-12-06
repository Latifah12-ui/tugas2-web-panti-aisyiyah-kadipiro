from decimal import Decimal

from django.core.exceptions import ValidationError
from django.core.validators import MinValueValidator
from django.db import models
from django.utils import timezone
from django.utils.text import slugify


def unique_slug(instance, source):
    base = slugify(source)[:200] or "item"
    slug, n = base, 2
    model = instance.__class__
    while model.objects.filter(slug=slug).exclude(pk=instance.pk).exists():
        slug = f"{base}-{n}"
        n += 1
    return slug


class Profil(models.Model):
    class Jenis(models.TextChoices):
        PRM = "prm", "PRM"
        PENDIDIKAN = "aum_pendidikan", "AUM pendidikan"
        KESEHATAN = "aum_kesehatan", "AUM kesehatan"
        SOSIAL = "aum_sosial", "AUM sosial"
        EKONOMI = "aum_ekonomi", "AUM ekonomi"
        LAINNYA = "aum_lainnya", "AUM lainnya"

    nama = models.CharField(max_length=200)
    nama_singkat = models.CharField(max_length=80)
    jenis = models.CharField(max_length=20, choices=Jenis.choices, default=Jenis.SOSIAL)
    organisasi_induk = models.CharField(max_length=200, help_text="mis. PCA/PDA/PCM induk")
    tagline = models.CharField(max_length=250, blank=True)
    tentang = models.TextField()
    sejarah = models.TextField()
    visi = models.TextField()
    misi = models.TextField(help_text="Satu misi per baris")
    alamat = models.TextField()
    telepon = models.CharField(max_length=50, blank=True)
    email = models.EmailField(blank=True)
    jam_layanan = models.CharField(max_length=200, blank=True)
    gambar_utama = models.ImageField(upload_to="profil/", blank=True)
    angka1_label = models.CharField(max_length=80)
    angka1_nilai = models.CharField(max_length=40)
    angka2_label = models.CharField(max_length=80)
    angka2_nilai = models.CharField(max_length=40)
    angka3_label = models.CharField(max_length=80)
    angka3_nilai = models.CharField(max_length=40)

    class Meta:
        verbose_name = "profil"
        verbose_name_plural = "profil"

    def clean(self):
        if not self.pk and Profil.objects.exists():
            raise ValidationError("Profil hanya boleh satu baris.")

    def save(self, *args, **kwargs):
        self.clean()
        super().save(*args, **kwargs)

    def __str__(self):
        return self.nama


class Pengurus(models.Model):
    nama = models.CharField(max_length=150)
    jabatan = models.CharField(max_length=150)
    periode = models.CharField(max_length=20, help_text="mis. 2022–2027")
    foto = models.ImageField(upload_to="pengurus/", blank=True)
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["urutan", "id"]
        verbose_name_plural = "pengurus"

    def __str__(self):
        return f"{self.nama} — {self.jabatan}"


class Layanan(models.Model):
    nama = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    ringkasan = models.CharField(max_length=300)
    deskripsi = models.TextField()
    gambar = models.ImageField(upload_to="layanan/", blank=True)
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["urutan", "id"]
        verbose_name = "layanan/program"
        verbose_name_plural = "layanan/program"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = unique_slug(self, self.nama)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.nama


class BeritaQuerySet(models.QuerySet):
    def terbit(self):
        return self.filter(status=Berita.Status.TERBIT, tanggal_terbit__lte=timezone.now())


class Berita(models.Model):
    class Status(models.TextChoices):
        DRAF = "draf", "Draf"
        TERBIT = "terbit", "Terbit"

    judul = models.CharField(max_length=250)
    slug = models.SlugField(max_length=270, unique=True, blank=True)
    ringkasan = models.CharField(max_length=300)
    isi = models.TextField()
    gambar_sampul = models.ImageField(upload_to="berita/", blank=True)
    tanggal_terbit = models.DateTimeField(default=timezone.now)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.DRAF)

    objects = BeritaQuerySet.as_manager()

    class Meta:
        ordering = ["-tanggal_terbit", "-id"]
        verbose_name_plural = "berita"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = unique_slug(self, self.judul)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.judul


class Agenda(models.Model):
    nama = models.CharField(max_length=200)
    waktu_mulai = models.DateTimeField()
    tempat = models.CharField(max_length=200)
    keterangan = models.TextField(blank=True)

    class Meta:
        ordering = ["waktu_mulai"]
        verbose_name_plural = "agenda"

    def __str__(self):
        return self.nama


class Pesan(models.Model):
    nama = models.CharField(max_length=120)
    email = models.EmailField()
    subjek = models.CharField(max_length=200)
    pesan = models.TextField()
    waktu_kirim = models.DateTimeField(auto_now_add=True)
    sudah_dibaca = models.BooleanField(default=False)

    class Meta:
        ordering = ["-waktu_kirim"]
        verbose_name = "pesan masuk"
        verbose_name_plural = "pesan masuk"

    def __str__(self):
        return f"{self.subjek} — {self.nama}"


class Tautan(models.Model):
    nama = models.CharField(max_length=150)
    url = models.URLField()
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["urutan", "id"]
        verbose_name = "tautan terkait"
        verbose_name_plural = "tautan terkait"

    def __str__(self):
        return self.nama


class KebutuhanDonasi(models.Model):
    class Prioritas(models.TextChoices):
        MENDESAK = "mendesak", "Mendesak"
        SEDANG = "sedang", "Sedang"
        RUTIN = "rutin", "Rutin"

    nama = models.CharField(max_length=200)
    deskripsi = models.TextField(blank=True)
    jumlah_dibutuhkan = models.DecimalField(
        max_digits=12, decimal_places=2, validators=[MinValueValidator(Decimal("0.01"))]
    )
    jumlah_terpenuhi = models.DecimalField(
        max_digits=12, decimal_places=2, default=Decimal("0"), validators=[MinValueValidator(Decimal("0"))]
    )
    satuan = models.CharField(max_length=40, help_text="mis. kg, paket, atau rupiah")
    prioritas = models.CharField(max_length=10, choices=Prioritas.choices, default=Prioritas.SEDANG)
    urutan = models.PositiveIntegerField(default=0)
    ditampilkan = models.BooleanField(
        default=False, help_text="Aktifkan hanya setelah kebutuhan dan jumlahnya diverifikasi."
    )
    diperbarui = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["urutan", "id"]
        verbose_name = "kebutuhan donasi"
        verbose_name_plural = "kebutuhan donasi"

    def __str__(self):
        return self.nama


class CaraDonasi(models.Model):
    nama = models.CharField(max_length=150)
    instruksi = models.TextField(
        help_text="Cantumkan hanya kanal resmi yang telah diverifikasi; hindari rekening pribadi."
    )
    nama_bank = models.CharField(max_length=100, blank=True)
    nomor_rekening = models.CharField(max_length=100, blank=True)
    atas_nama = models.CharField(max_length=150, blank=True)
    logo_bank = models.ImageField(upload_to="donasi/logo/", blank=True)
    gambar_qr = models.ImageField(upload_to="donasi/", blank=True)
    urutan = models.PositiveIntegerField(default=0)
    aktif = models.BooleanField(
        default=False, help_text="Aktifkan setelah informasi dan kepemilikan kanal donasi diverifikasi."
    )
    diperbarui = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["urutan", "id"]
        verbose_name = "cara donasi"
        verbose_name_plural = "cara donasi"

    def __str__(self):
        return self.nama


class KonfirmasiDonasi(models.Model):
    class Metode(models.TextChoices):
        TRANSFER_BANK = "transfer_bank", "Transfer Bank"
        QRIS = "qris", "QRIS"

    nama = models.CharField(max_length=150)
    email = models.EmailField()
    no_hp = models.CharField(max_length=30, blank=True)
    nominal = models.DecimalField(
        max_digits=12, decimal_places=0, validators=[MinValueValidator(Decimal("10000"))]
    )
    metode = models.CharField(max_length=20, choices=Metode.choices)
    cara_donasi = models.ForeignKey(
        CaraDonasi, on_delete=models.SET_NULL, blank=True, null=True, related_name="konfirmasi_donasi"
    )
    bukti = models.ImageField(upload_to="donasi/bukti/")
    pesan = models.TextField(blank=True)
    dibuat = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, default="menunggu")

    class Meta:
        ordering = ["-dibuat"]
        verbose_name = "konfirmasi donasi"
        verbose_name_plural = "konfirmasi donasi"

    def __str__(self):
        return f"Konfirmasi {self.nama} — {self.dibuat:%Y-%m-%d}"
