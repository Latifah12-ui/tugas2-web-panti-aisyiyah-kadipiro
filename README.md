# Website Panti Asuhan Yatim Putri 'Aisyiyah II Kadipiro

> Website informasi dan layanan digital untuk Panti Asuhan Yatim Putri 'Aisyiyah II Kadipiro Surakarta. Proyek ini dibuat sebagai tugas mata kuliah Pemrograman Web berbasis Framework (TIF1336).

Website memuat profil panti, layanan, berita, agenda, unduhan, kontak, dan informasi donasi. Konten yang dikelola pengurus tersedia melalui Django Admin.

## Anggota kelompok

| Nama | NIM |
|---|---|
| Annida Mayang Eka Pratiwi | L200240160 |
| Latifah Puji Lestari | L200240170 |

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
docker compose up --build
```

Frontend tersedia di `http://localhost:3000`, API di `http://localhost:8000`, dan panel admin di `http://localhost:3000/admin/`. Backend menjalankan migrasi saat container dimulai. Untuk menyiapkan konten awal dan akun admin:

```powershell
docker compose exec api uv run python manage.py seed_data
docker compose exec api uv run python manage.py createsuperuser
```

Hentikan layanan dengan `Ctrl+C`, atau jalankan `docker compose down` dari terminal lain.

## Konfigurasi environment

Jangan commit file `.env` atau membagikan isinya. Gunakan file contoh sebagai acuan:

| File | Dipakai oleh | Pengaturan utama |
|---|---|---|
| `backend/.env` | Backend yang dijalankan langsung dengan `uv` | `SECRET_KEY`, `DEBUG`, `DATABASE_URL`, host dan CORS |
| `.env` di root | Docker Compose | kredensial lokal, `SECRET_KEY`, `DATABASE_URL`, port |
| `frontend/.env` | Vite | `VITE_API_URL` |

Untuk Neon, ambil connection string dari tombol **Connect** di Neon Console dan isi `DATABASE_URL` pada environment yang benar. Backend lokal membaca `backend/.env`; Docker Compose membaca `.env` di root proyek. Gunakan connection string pooled bila diperlukan, dan jangan menyimpan URL berisi kredensial di Git.

Tanpa `DATABASE_URL`, backend langsung menggunakan SQLite lokal. Pada Docker Compose, database default adalah PostgreSQL dalam container `db`. Mengubah `DATABASE_URL` tidak memindahkan data dari database sebelumnya.

Frontend menggunakan `VITE_API_URL=/api` secara default. Pada Docker, nilainya diteruskan sebagai build argument dan request API diproxy oleh Nginx.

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
