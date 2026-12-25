# Website Panti Asuhan Aisyiyah â€” Tugas 2 TIF1336

> **Lengkapi bagian bertanda `ISI`.** Kerangka kode sudah jadi; data riil dan deployment harus Anda isi sendiri.

## Anggota
| Nama | NIM | Kontribusi |
|---|---|---|
| ISI | ISI | ISI |

## Objek yang dipilih
Nama lengkap: **Panti Asuhan Yatim Putri Aisyiyah II Kadipiro** Â· Jenis: AUM sosial Â· Wilayah: Kadipiro, Banjarsari, Surakarta Â· Organisasi induk: PDA 'Aisyiyah Kota Surakarta
Pengurus pemberi izin: **Dra. Elly Elliyun, Ketua Panti**

### Sumber data
| Data | Sumber | Tanggal diambil |
|---|---|---|
| Alamat: Jl. Tulang Bawang Utara 41, Surakarta | Tautan Google Maps pilihan objek | ISI tanggal |
| Mulai beroperasi 25 Des 1996; di bawah PDA Surakarta | Jurnal pengabdian (ejurnalmalahayati.ac.id, artikel 5670) | ISI tanggal |
| Kecamatan Banjarsari | Jurnal pengabdian (Garuda Kemdikbud, Suryanti & Kusumaningtyas) | ISI tanggal |
| Profil, alamat, visi, misi, pengurus, layanan, dan jadwal | Daftar Pertanyaan: Website Panti Asuhan Yatim Putri Aisyiyah II Kadipiro Surakarta | 23 Desember 2026 |

Aturan data: tidak ada foto anak asuh yang wajahnya dapat dikenali, tidak ada data anak asuh (nama, foto, kondisi), tidak ada nomor HP pribadi/alamat rumah/NIK. Data yang tidak ada ditulis "belum tersedia".

### Kode yang dipakai ulang dari Tugas 1
ISI (bagian + repo asal), atau "tidak ada".

## Arsitektur
Browser â†’ Frontend (Vite + React, domain `ISI`) â†’ API Django/DRF (`ISI`) â†’ PostgreSQL (`ISI`) dan object storage (`ISI`).

## Menjalankan di laptop
```bash
# Backend
cd backend
cp .env.example .env            # isi SECRET_KEY, DEBUG=True
uv sync
uv run python manage.py migrate
uv run python manage.py seed_data
uv run python manage.py createsuperuser
uv run python manage.py runserver
uv run python manage.py test    # 23 test

# Frontend
cd frontend
cp .env.example .env
npm install                     # commit package-lock.json
npm run dev                     # http://localhost:5173
```
Letakkan logo Muhammadiyah (Wikimedia Commons, tanpa diubah) di `frontend/public/logo-muhammadiyah.svg`.

## Docker
```bash
cp .env.example .env            # opsional
docker compose up --build       # web :3000, API :8000
docker compose exec api uv run python manage.py seed_data
docker compose exec api uv run python manage.py createsuperuser
```
`API_PORT` mengatur port API pada host (default `8000`); ubah jika port tersebut sedang dipakai.
Untuk memakai Neon, isi `DATABASE_URL` pada `.env` di root proyek dengan connection string dari Neon (gunakan URL pooled dan `sslmode=require`). Jangan commit `.env`. Mengganti URL database tidak memindahkan data PostgreSQL lokal secara otomatis.
Untuk akses sementara dari perangkat lain di Wi-Fi yang sama, ubah `LAN_HOST` di `.env` menjadi IPv4 komputer ini (lihat `ipconfig`), lalu jalankan ulang `docker compose up --build -d`. Perangkat lain membuka `http://<LAN_HOST>:3000`. Frontend mem-proxy API melalui Docker; port API hanya terikat ke komputer ini. Izinkan akses port 3000 hanya pada jaringan **Private** di Windows Firewall, jangan membuka akses publik.
Panel admin dapat dibuka tanpa tautan publik di `http://localhost:3000/admin/` (Docker) atau `http://localhost:5173/admin/` (Vite).
Halaman publik `/donasi` menampilkan kebutuhan dan cara donasi yang sudah dipublikasikan. Pengurus mengelolanya dari menu **Kebutuhan donasi** dan **Cara donasi** di Admin; data baru disembunyikan sampai diverifikasi dan diaktifkan. Tidak ada kebutuhan atau kanal pembayaran contoh yang dibuat otomatis.
Prasyarat: `backend/uv.lock`, `backend/website/migrations/`, dan `frontend/package-lock.json` sudah di-commit.

## Penyimpanan token
Access dan refresh token JWT disimpan di **sessionStorage** (hilang saat tab ditutup). Risikonya: skrip yang disuntikkan lewat XSS dapat membaca token; mitigasinya React meng-escape output, tidak ada `dangerouslySetInnerHTML`, dan access token hanya berlaku 30 menit. Saat access token kedaluwarsa, FE otomatis meminta token baru dengan refresh token; jika refresh juga kedaluwarsa (1 hari) atau ditolak, token dihapus dan pengguna diarahkan ke `/masuk`.

## Produksi (ISI)
- FE: ISI Â· API: ISI Â· `/api/docs/`: ISI
- Platform dan alasan: ISI
- Domain: registrar ISI, nama domain ISI

| Nama | Tipe | Nilai |
|---|---|---|
| ISI | CNAME | ISI |

## Environment variable
Lihat `backend/.env.example`, `frontend/.env.example`, `.env.example`. `VITE_API_URL` ditanam saat build (di Docker lewat build arg).
Untuk SPA di Vercel/Netlify tambahkan rewrite semua path ke `/index.html`.
Akun demo staf dikirim terpisah (jangan di-commit).

