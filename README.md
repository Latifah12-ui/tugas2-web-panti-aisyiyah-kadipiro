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

Perintah `seed_data` mengisi atau menyelaraskan konten awal dari `backend/seed/data.json`, termasuk gambar di `backend/seed/images/`. Saat menjalankan backend langsung, jalankan perintah ini setelah migrasi.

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

Frontend tersedia di `http://localhost:3000`, API di `http://localhost:8000`, dan panel admin di `http://localhost:3000/admin/`. Backend otomatis menjalankan migrasi dan sinkronisasi `seed_data` (termasuk gambar dari `backend/seed/images/`) saat container dimulai. Perintah seed aman dijalankan berulang; konten awal yang ada diperbarui tanpa membuat duplikat. Buat akun admin satu kali:

```powershell
docker compose exec api uv run python manage.py createsuperuser
```

PostgreSQL memakai volume bernama `pgdata` dan unggahan lokal memakai volume bernama `media`. `docker compose down` mempertahankan keduanya; `docker compose down -v` menghapusnya. Uji pemulihan lokal dari PowerShell:

```powershell
docker compose up --build -d
docker compose ps
docker compose logs --tail 100 api
Invoke-RestMethod http://localhost:8000/api/berita/
Invoke-RestMethod http://localhost:8000/api/profil/
docker compose down
docker compose up -d
docker compose ps
docker compose logs --tail 100 api
Invoke-RestMethod http://localhost:8000/api/berita/
Invoke-RestMethod http://localhost:8000/api/profil/
```

Pastikan service `db`, `api`, dan `web` berstatus `running`, log API menunjukkan migrasi, sinkronisasi seed, lalu Gunicorn tanpa traceback, dan kedua endpoint mengembalikan JSON. Untuk memeriksa gambar unggahan baru, buka nilai `gambar_sampul` dari respons berita di browser; alamat lokal biasanya diawali `http://localhost:8000/media/`. Berita awal beserta gambar disalin dari seed saat startup. Akun admin/dashboard dibuat satu kali melalui `createsuperuser`; berita baru dan gambarnya tersimpan di PostgreSQL dan volume `media`. Perintah ini mengasumsikan Docker Desktop aktif dan dapat diakses terminal.

#### Checklist verifikasi lokal

| Pemeriksaan | Hasil saat ini |
|---|---|
| Kompilasi command seed Python | Lulus (`compileall`) |
| Semua gambar seed yang dirujuk ditemukan | Lulus |
| `docker compose ps` | Lulus; service `db`, `api`, dan `web` berjalan (dikonfirmasi saat pengujian lokal). |
| Endpoint API `/api/berita/` | Lulus; API merespons dan data berita dapat dimuat (dikonfirmasi saat pengujian lokal). |
| Berita dan gambar tetap tersedia setelah `docker compose down` lalu `up` | Lulus; data dan gambar tetap aman setelah restart Compose (dikonfirmasi saat pengujian lokal). |
| Login dan unggah berita bergambar lewat `/masuk` | Perlu uji manual |
| Django Admin bergaya dengan `DEBUG=False` | Konfigurasi tersedia; perlu uji tampilan manual |

Setelah pengujian Docker berhasil, ganti status “Belum diuji” di tabel dengan tanggal dan hasil aktual. Jangan mencatat uji sebagai lulus hanya berdasarkan keberadaan volume di Compose.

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

Di lingkungan lokal, frontend dan API dijalankan dengan Docker Compose. Domain frontend yang digunakan adalah `https://web.aisyiyah2kadipiro.my.id/`. Frontend disiapkan untuk Vercel dengan **Root Directory** `frontend`. Django membutuhkan runtime server dan database PostgreSQL persisten; deployment frontend Vercel saja tidak menjalankan API. Tempatkan backend di layanan yang mendukung Docker (misalnya Render atau Railway), database di Neon/Supabase, dan unggahan di Cloudinary/Supabase Storage/R2. Atur `VITE_API_URL` di Vercel ke URL API publik yang berakhiran `/api`, lalu redeploy frontend. Backend perlu `DEBUG=False`, `SECRET_KEY`, `DATABASE_URL`, `ALLOWED_HOSTS` yang mencakup hostname API, serta `CORS_ALLOWED_ORIGINS` yang mencakup domain frontend. Untuk Django Admin, tambahkan domain frontend ke `CSRF_TRUSTED_ORIGINS`. Gunakan object storage untuk media karena filesystem container layanan tidak persisten.

Setelah deployment, isi tabel berikut dengan nilai sebenarnya.

| Komponen | URL produksi/platform |
|---|---|
| URL produksi frontend | [https://web.aisyiyah2kadipiro.my.id/](https://web.aisyiyah2kadipiro.my.id/) |
| API HTTPS | [https://panti-aisyiyah-api.vercel.app/api/](https://panti-aisyiyah-api.vercel.app/api/) |
| Dokumentasi API (`/api/docs/`) | [https://panti-aisyiyah-api.vercel.app/api/docs/](https://panti-aisyiyah-api.vercel.app/api/docs/) |
| Platform frontend/backend/database/media | Frontend dan backend: Vercel; database: Neon PostgreSQL (`DATABASE_URL`); media: Cloudinary (`CLOUDINARY_URL`). Kedua variabel dikonfirmasi tersedia untuk environment Production Vercel. |
| Nama domain | `aisyiyah2kadipiro.my.id` |
| Registrar | HostingWebsite.co.id |
| Status domain | Aktif |
| Tanggal registrasi | 27 Desember 2026 |
| Tanggal kedaluwarsa | 27 Desember 2027 |

#### Verifikasi fitur produksi

Berdasarkan tangkapan layar pengujian:

| Fitur | Hasil |
|---|---|
| Login ke Django Admin | Berhasil; halaman admin tampil dengan gaya kustom. |
| Membuat berita dari admin | Berhasil; berita uji “contoh” terlihat pada daftar admin. |
| Mengunggah dan menampilkan gambar berita | Berhasil; gambar tampil pada kartu berita di frontend. |
| Backend menyimpan dan menyajikan data berita | Berhasil untuk operasi pada tangkapan layar di atas. |
| `DEBUG=False` di produksi | Perlu dikonfirmasi dari environment backend; tampilan admin saja tidak membuktikan nilai DEBUG. |
| Data dan media bertahan setelah Docker `down` lalu `up` | Uji terpisah belum dilakukan; screenshot produksi tidak membuktikan restart Docker lokal. |

Salah satu screenshot membuka `/halaman-tidak-ada` pada host API dan mendapat halaman 404. Itu jalur yang tidak tersedia dan bukan endpoint uji API. Gunakan `/api/docs/` untuk dokumentasi API dan endpoint `/api/...` yang terdaftar untuk pemeriksaan layanan.

| Host/name DNS | Jenis record | Nilai/target | Tujuan |
|---|---|---|---|
| `web` | CNAME | `d2e74cf43ea0b00b.vercel-dns-017.com` | Frontend Vercel (`web.aisyiyah2kadipiro.my.id`) |

### Deploy frontend ke Vercel

1. Impor repository Git ke Vercel dan pilih **Root Directory** `frontend`. Tambahkan domain `web.aisyiyah2kadipiro.my.id` pada pengaturan Domains proyek Vercel.
2. Gunakan framework preset **Vite**, install command `npm ci`, build command `npm run build`, dan output directory `dist`.
3. Tambahkan environment variable `VITE_API_URL=https://panti-aisyiyah-api.vercel.app/api` pada Vercel, lalu deploy ulang setiap kali nilainya berubah. Dokumentasi API: `https://panti-aisyiyah-api.vercel.app/api/docs/`.
4. Di backend, izinkan `web.aisyiyah2kadipiro.my.id` pada `CORS_ALLOWED_ORIGINS` dan hostname API pada `ALLOWED_HOSTS`. Tambahkan `https://web.aisyiyah2kadipiro.my.id` ke `CSRF_TRUSTED_ORIGINS` jika memakai Django Admin.
5. Pada backend, set `DEBUG=False`, `SECRET_KEY`, `DATABASE_URL` dari Neon, dan `CLOUDINARY_URL` dari Cloudinary. Pastikan backend Vercel benar-benar menerima kedua variabel itu pada environment Production. Jangan mengandalkan media lokal container produksi.

Konfigurasi SPA di `frontend/vercel.json` mengarahkan rute seperti `/masuk` ke aplikasi React. `DATABASE_URL` Neon dan `CLOUDINARY_URL` Cloudinary tersedia untuk environment Production Vercel; nilai rahasia tidak disimpan di repo. `VITE_API_URL` frontend diarahkan ke `https://panti-aisyiyah-api.vercel.app/api`; login admin dan unggah berita bergambar telah terlihat berhasil pada tangkapan layar pengujian.

## Dashboard dan token

Login pengurus tersedia di `/masuk`; dashboard ada di `/kelola`. Dashboard meminta token JWT melalui `/api/auth/token/`, menyediakan pengelolaan berita (termasuk unggah sampul), melihat pesan masuk, menandai pesan sebagai dibaca, dan keluar.

Access dan refresh token disimpan di `sessionStorage`. Data ini tersedia bagi JavaScript pada origin yang sama, sehingga celah XSS dapat membacanya. Token dihapus saat pengguna keluar atau saat refresh token ditolak/kedaluwarsa. Jika access token kedaluwarsa, frontend mencoba memperbaruinya memakai refresh token; bila pembaruan gagal, pengguna diminta masuk kembali.

## Demo dan presentasi

- Video demo: **tambahkan tautan setelah video diunggah**.
- URL produksi frontend untuk presentasi: [https://web.aisyiyah2kadipiro.my.id/](https://web.aisyiyah2kadipiro.my.id/).
- Dokumentasi API produksi: [https://panti-aisyiyah-api.vercel.app/api/docs/](https://panti-aisyiyah-api.vercel.app/api/docs/).
- Bukti uji API, login, unggah gambar, dan restart Docker: **tambahkan hasil/tangkapan layar setelah diuji**.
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
