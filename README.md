# Website Panti Asuhan Yatim Putri 'Aisyiyah II Kadipiro

> Website informasi dan layanan digital untuk Panti Asuhan Yatim Putri 'Aisyiyah II Kadipiro Surakarta. Proyek ini dibuat sebagai tugas mata kuliah Pemrograman Web berbasis Framework (TIF1336).

Website memuat profil panti, layanan, berita, agenda, unduhan, kontak, dan informasi donasi. Konten dapat dikelola melalui Django Admin dan sebagian fitur berita/pesan melalui dashboard pengurus.

## Objek dan sumber data

| Informasi | Keterangan |
|---|---|
| Nama objek | Panti Asuhan Yatim Putri 'Aisyiyah II Kadipiro |
| Jenis | AUM sosial (panti asuhan) |
| Alamat | Jl. Tulang Bawang Utara No. 41, Sukomulyo, Kadipiro, Banjarsari, Surakarta, Jawa Tengah 57136 |
| Kelurahan / Kecamatan | Kadipiro / Banjarsari |
| Kota / Provinsi | Surakarta / Jawa Tengah |
| Organisasi induk | PD 'Aisyiyah Surakarta |

Catat sumber yang benar-benar digunakan. Jangan menyajikan informasi yang belum terverifikasi sebagai fakta. Tambahkan baris dan tanggal akses sebelum pengumpulan tugas.

| Data yang ditampilkan | Sumber (URL/wawancara/dokumen) | Tanggal diambil | Izin/nama pemberi izin |
|---|---|---|---|
| Profil, alamat, sejarah, visi dan misi | Materi dikirim langsung oleh Ibu Elly Elliyun | 24 Desember 2026 | Ibu Elly Elliyun; diizinkan untuk dipublikasikan |
| Pengurus dan kontak resmi | Materi dikirim langsung oleh Ibu Elly Elliyun | 24 Desember 2026 | Ibu Elly Elliyun; diizinkan untuk dipublikasikan |
| Layanan/program, berita dan agenda | Materi dikirim langsung oleh Ibu Elly Elliyun | 24 Desember 2026 | Ibu Elly Elliyun; diizinkan untuk dipublikasikan |
| Foto dan materi visual yang dikirim | Materi dikirim langsung oleh Ibu Elly Elliyun | 24 Desember 2026 | Ibu Elly Elliyun; diizinkan untuk dipublikasikan |


## Anggota kelompok dan kontribusi

| Nama | NIM | Kontribusi |
|---|---|---|
| Annida Mayang Eka Pratiwi | L200240160 | Berdasarkan commit: tampilan beranda dan profil, struktur organisasi, footer dan tautan lokasi, seed data, serta perbaikan proxy API. |
| Latifah Puji Lestari | L200240170 | Berdasarkan commit: setup backend, Docker dan dukungan Neon; admin dan test; dashboard kelola; halaman berita, layanan, donasi, dan kontak; serta dokumentasi dan footer. |

### Pemakaian ulang kode

Tidak ada kode dari Tugas 1 yang digunakan ulang dalam proyek ini.

## Teknologi

- **Frontend:** React, Vite, React Router
- **Backend:** Django REST Framework, JWT, OpenAPI/Swagger
- **Database:** SQLite untuk pengembangan lokal; PostgreSQL termasuk Neon dapat digunakan melalui `DATABASE_URL`
- **Media:** penyimpanan lokal, dengan opsi object storage S3-compatible
- **Docker:** Docker Compose untuk menjalankan frontend dan API bersama

## Menjalankan untuk pengembangan

### Prasyarat

- Node.js dan npm
- Python 3.12 atau lebih baru
- [uv](https://docs.astral.sh/uv/)
- Git

Buka dua terminal dari folder proyek.

### 1. Backend

Di PowerShell:

```powershell
cd backend
Copy-Item .env.example .env
```

Isi `SECRET_KEY` pada `backend/.env` dengan nilai acak lokal memakai `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`, lalu jalankan:

```powershell
uv sync
uv run python manage.py migrate
uv run python manage.py seed_data
uv run python manage.py createsuperuser
uv run python manage.py runserver 0.0.0.0:8000
```

Backend tersedia di `http://127.0.0.1:8000`. Dokumentasi API ada di `http://127.0.0.1:8000/api/docs/`, dan panel admin di `http://127.0.0.1:8000/admin/`.

Perintah `seed_data` mengisi atau menyelaraskan konten awal dari `backend/website/seed/data.json`. Jalankan setelah migrasi bila ingin memakai konten awal proyek.

### 2. Frontend

Di terminal kedua, dari folder proyek:

```powershell
cd frontend
npm ci
npm run dev
```

Buka `http://localhost:5173`. Vite meneruskan permintaan `/api`, `/admin`, `/static`, dan `/media` ke backend lokal pada port `8000`.

## Menjalankan dengan Docker

Dari folder proyek:

```powershell
Copy-Item .env.example .env
```

Isi `SECRET_KEY` dan `POSTGRES_PASSWORD` pada `.env` dengan nilai acak yang hanya disimpan lokal. Buat satu nilai untuk tiap variabel dengan perintah berikut:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Compose akan menolak konfigurasi jika salah satu variabel wajib kosong. Jangan gunakan nilai contoh tetap sebagai secret. Lalu jalankan:

```powershell
docker compose up --build
```

Frontend tersedia di `http://localhost:3000`, API di `http://localhost:8000`, dan panel admin di `http://localhost:3000/admin/`. Backend menjalankan migrasi saat container dimulai. Untuk menyiapkan konten awal dan akun admin:

```powershell
docker compose exec api uv run python manage.py seed_data
docker compose exec api uv run python manage.py createsuperuser
```

Hentikan layanan dengan `Ctrl+C`, atau jalankan `docker compose down` dari terminal lain.

### Menjalankan test backend

Dari folder proyek, jalankan:

```powershell
docker compose exec api uv run python manage.py test
```

Test terakhir yang dijalankan pada **27 Desember 2026** menemukan 23 test dan semuanya lulus. Test menggunakan database sementara Django; database utama tidak dihapus.

## Konfigurasi environment

Jangan commit file `.env` atau membagikan isinya. File contoh sengaja tidak berisi secret. Django dan Docker Compose membutuhkan secret non-kosong dari environment lokal; buat nilai acak baru untuk tiap instalasi:

| File | Dipakai oleh | Pengaturan utama |
|---|---|---|
| `backend/.env` | Backend yang dijalankan langsung dengan `uv` | `SECRET_KEY`, `DEBUG`, `DATABASE_URL`, host dan CORS |
| `.env` di root | Docker Compose | kredensial lokal, `SECRET_KEY`, `DATABASE_URL`, port |
| `frontend/.env` | Vite | `VITE_API_URL` |

Untuk Neon, ambil connection string dari tombol **Connect** di Neon Console dan isi `DATABASE_URL` pada environment yang benar. Backend lokal membaca `backend/.env`; Docker Compose membaca `.env` di root proyek. Gunakan connection string pooled bila diperlukan, dan jangan menyimpan URL berisi kredensial di Git.

Tanpa `DATABASE_URL`, backend langsung menggunakan SQLite lokal. Pada Docker Compose, database default adalah PostgreSQL dalam container `db`. Mengubah `DATABASE_URL` tidak memindahkan data dari database sebelumnya.

Frontend menggunakan `VITE_API_URL=/api` secara default. Pada Docker, nilainya diteruskan sebagai build argument dan request API diproxy oleh Nginx.

## Arsitektur

```text
Browser
  └── Frontend React + Vite (Nginx, port 3000 di Docker)
        └── /api → Django REST Framework + Gunicorn (port 8000)
              └── PostgreSQL (Docker lokal) atau PostgreSQL melalui DATABASE_URL
              └── Media lokal (volume Docker); object storage S3-compatible opsional
```

Di lingkungan lokal, frontend dan API dijalankan dengan Docker Compose. **Deployment produksi, domain, dan DNS belum dicatat di repo ini.** Setelah deployment, isi tabel berikut dengan nilai sebenarnya.

| Komponen | URL produksi/platform |
|---|---|
| Frontend HTTPS pada domain milik anggota | **Belum diisi** |
| API HTTPS | **Belum diisi** |
| Dokumentasi API (`/api/docs/`) | **Belum diisi** |
| Platform frontend/backend/database/media | **Belum diisi** |
| Registrar dan nama domain | **Belum diisi** |

| Host/name DNS | Jenis record | Nilai/target | Tujuan |
|---|---|---|---|
| **Isi setelah domain disiapkan** | CNAME/A sesuai instruksi platform | **Isi target aktual** | Frontend/API |

## Dashboard dan token

Login pengurus tersedia di `/masuk`; dashboard ada di `/kelola`. Dashboard meminta token JWT melalui `/api/auth/token/`, menyediakan pengelolaan berita (termasuk unggah sampul), melihat pesan masuk, menandai pesan sebagai dibaca, dan keluar.

Access dan refresh token disimpan di `sessionStorage`. Data ini tersedia bagi JavaScript pada origin yang sama, sehingga celah XSS dapat membacanya. Token dihapus saat pengguna keluar atau saat refresh token ditolak/kedaluwarsa. Jika access token kedaluwarsa, frontend mencoba memperbaruinya memakai refresh token; bila pembaruan gagal, pengguna diminta masuk kembali.

## Demo dan presentasi

- Video demo: **tambahkan tautan setelah video diunggah**.
- URL produksi untuk presentasi: **tambahkan setelah deployment**.
- Presentasi kelas: jelaskan objek dan sumber data, izin, demo dashboard, arsitektur, keputusan platform, dan kendala proyek.

## Endpoint penting

| URL | Kegunaan |
|---|---|
| `/api/docs/` | Dokumentasi Swagger API |
| `/api/schema/` | Skema OpenAPI |
| `/admin/` | Panel pengelolaan Django |
| `/api/auth/token/` | Membuat access dan refresh token |
| `/api/auth/token/refresh/` | Memperbarui access token |

Halaman utama frontend: `/`, `/profil`, `/layanan`, `/berita`, `/agenda`, `/unduhan`, `/donasi`, dan `/kontak`.

## Struktur proyek

```text
backend/      Django API, model, admin, migrasi, dan data awal
frontend/     React SPA dan konfigurasi Vite/Nginx
compose.yaml  Layanan Docker Compose
```

## Privasi dan keamanan

- Jangan masukkan `.env`, password, token, atau connection string ke commit.
- Buat `SECRET_KEY` khusus untuk deployment dan set `DEBUG=False` di produksi.
- Hindari mempublikasikan data pribadi atau foto anak asuh yang dapat dikenali.
- Pastikan konten dan informasi donasi sudah mendapat persetujuan pengurus sebelum dipublikasikan.
