import { Link, useParams } from "react-router-dom";
import { useFetch, useTitle } from "../hooks.js";
import Status from "../components/Status.jsx";
import MediaImage from "../components/MediaImage.jsx";
import { isRealProgram } from "../programs.js";

const GALERI_TAPAK_SUCI = [
  { src: "/layanan/tapak-suci/latihan-2.jpeg", alt: "Peserta bersiap mengikuti latihan Tapak Suci", caption: "Persiapan latihan di aula panti." },
  { src: "/layanan/tapak-suci/latihan-3.jpeg", alt: "Peserta mengikuti rangkaian latihan Tapak Suci", caption: "Peserta mengikuti latihan bersama." },
  { src: "/layanan/tapak-suci/latihan-4.jpeg", alt: "Latihan Tapak Suci di aula", caption: "Suasana latihan di aula." },
  { src: "/layanan/tapak-suci/latihan-5.jpeg", alt: "Peserta berlatih bersama", caption: "Kegiatan olahraga dan pembinaan." },
];

const GALERI_KETERAMPILAN = [
  {
    src: "/layanan/keterampilan/keterampilan-bros.jpeg",
    alt: "Hasil keterampilan membuat bros",
    caption: "Contoh hasil kegiatan keterampilan membuat bros.",
  },
];

const GALERI_LOGMART = [
  { src: "/layanan/logmart/logmart-interior-1.jpeg", alt: "Lorong rak produk di Toko LOGMart", caption: "Rak produk di bagian dalam toko." },
  { src: "/layanan/logmart/logmart-interior-2.jpeg", alt: "Lorong lain di bagian dalam Toko LOGMart", caption: "Area rak lainnya di dalam toko." },
  { src: "/layanan/logmart/logmart-interior-3.jpeg", alt: "Berbagai barang tersusun di rak Toko LOGMart", caption: "Berbagai barang tersusun di dalam toko." },
  { src: "/layanan/logmart/logmart-interior-4.jpeg", alt: "Area belakang dan rak Toko LOGMart", caption: "Area belakang toko." },
];

const JADWAL_PEMBINAAN = [
  { day: "Senin", subuh: "Muroja'ah hafalan ¼ juz (28, 29, 30); dzikir pagi", maghrib: "Komunikasi dan kedisiplinan", isya: "Talaqi hafalan (ziyadah); belajar mandiri" },
  { day: "Selasa", subuh: "Muroja'ah hafalan ¼ juz (28, 29, 30); dzikir pagi", maghrib: "Ke-'Aisyiyahan", isya: "Tahsin (pekan 1, 2, dan 3); belajar mandiri" },
  { day: "Rabu", subuh: "Muroja'ah hafalan ¼ juz (28, 29, 30); dzikir pagi", maghrib: "Fiqih wanita", isya: "Talaqi hafalan (ziyadah); belajar mandiri" },
  { day: "Kamis", subuh: "Muroja'ah hafalan ¼ juz (28, 29, 30); dzikir pagi", maghrib: "Terjemahan Al-Qur'an", isya: "Talaqi hafalan (ziyadah); belajar mandiri" },
  { day: "Jumat", subuh: "Muroja'ah hafalan ¼ juz (28, 29, 30); dzikir pagi", maghrib: "Pengajian jamaah Masjid 'Aisyiyah", isya: "Belajar mandiri" },
  { day: "Sabtu", subuh: "Muroja'ah hafalan ¼ juz (28, 29, 30); dzikir pagi", maghrib: "Himpunan Putusan Tarjih", isya: "Tapak Suci (pekan 1, 2, dan 3); nonton film Islami" },
  { day: "Ahad", subuh: "Dzikir pagi; pengajian Ahad pagi", maghrib: "Aqidah dan akhlak", isya: "Tilawah kelompok halaqah; belajar mandiri" },
];

const KELOMPOK_PROGRAM = [
  {
    id: "pendek",
    judul: "Program Jangka Pendek",
    ringkasan: "Pengasuhan sementara yang mengutamakan kebutuhan dasar, kasih sayang, dan perlindungan anak.",
    slugs: ["pengasuhan-dan-perlindungan-anak"],
  },
  {
    id: "menengah",
    judul: "Program Jangka Menengah",
    ringkasan: "Dukungan keluarga, pendidikan formal, pembinaan karakter, kesehatan, dan kegiatan anak.",
    slugs: ["pendampingan-keluarga-dan-pendidikan", "pendidikan-dan-pembinaan-karakter", "layanan-kesehatan-dan-konseling", "ekstrakurikuler-tapak-suci"],
  },
  {
    id: "panjang",
    judul: "Program Jangka Panjang",
    ringkasan: "Pengembangan keterampilan, persiapan kerja, dan usaha produktif untuk mendukung kemandirian.",
    slugs: ["pengembangan-potensi-dan-keterampilan", "usaha-ekonomi-produktif-toko-logmart"],
  },
];

const FOTO_PROGRAM_FALLBACK = {
  "pengasuhan-dan-perlindungan-anak": "/berita/shoja-doa-bersama/kebersamaan-1.jpeg",
  "pendidikan-dan-pembinaan-karakter": "/berita/pembelajaran-ibadah-dan-akhlaq/suasana-belajar-1.jpeg",
  "pendampingan-keluarga-dan-pendidikan": "/berita/shoja-doa-bersama/kebersamaan-2.jpeg",
  "layanan-kesehatan-dan-konseling": "/berita/dokumentasi-kegiatan/rotary-penyuluhan.jpeg",
  "ekstrakurikuler-tapak-suci": "/layanan/tapak-suci/latihan-2.jpeg",
  "pengembangan-potensi-dan-keterampilan": "/layanan/keterampilan/keterampilan-bros.jpeg",
  "usaha-ekonomi-produktif-toko-logmart": "/layanan/logmart/logmart-cover.jpeg",
};

const KRITERIA_PENERIMAAN = [
  "Anak perempuan beragama Islam, berusia 8–13 tahun.",
  "Yatim, piatu, yatim piatu, atau berasal dari keluarga dengan kondisi ekonomi lemah.",
  "Termasuk anak yang terdampak masalah keluarga, bencana alam, atau daerah pertikaian.",
  "Sehat jasmani dan rohani.",
];

const BERKAS_PENERIMAAN = [
  "Fotokopi ijazah atau rapor terakhir.",
  "Fotokopi Kartu Keluarga, akta kelahiran, dan KTP orang tua atau wali.",
  "Surat keterangan kesehatan dan Surat Keterangan Tidak Mampu.",
  "Surat keterangan dari PCM, PCA, PRM, atau PRA setempat.",
];

function ServiceProgramShowcase({ list }) {
  const media = (item) => (item.gambar || FOTO_PROGRAM_FALLBACK[item.slug])
    ? <MediaImage src={item.gambar || FOTO_PROGRAM_FALLBACK[item.slug]} alt={item.nama} loading="lazy" />
    : <div className="service-program-placeholder" aria-hidden="true"><i className="bi bi-heart-pulse" /></div>;
  return (
    <div className="service-program-grid">
      {list.map((item) => (
        <Link className="service-program-card" to={`/layanan/${item.slug}`} key={item.id}>
          <div className="service-program-media">{media(item)}</div>
          <div className="service-program-body">
            <h3>{item.nama}</h3>
            <p>{item.ringkasan}</p>
            <span className="service-program-link">Selengkapnya <i className="bi bi-arrow-right" aria-hidden="true" /></span>
          </div>
        </Link>
      ))}
    </div>
  );
}

export function Layanan() {
  useTitle("Layanan & Program", "Layanan dan program pembinaan Panti Asuhan Aisyiyah II Kadipiro.");
  const s = useFetch("/layanan/");

  return (
    <section className="services-page featured-programs section">
      <style>{`
        .services-page .services-intro .services-eyebrow {
          font-family: "Inter", "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif !important;
          font-size: 11px !important;
          font-weight: 850 !important;
          letter-spacing: .16em !important;
          text-transform: uppercase !important;
        }
        .services-page .services-intro h1 {
          font-family: "Plus Jakarta Sans", "Inter", "Segoe UI", Arial, sans-serif !important;
          font-size: clamp(34px, 5vw, 52px) !important;
          font-weight: 800 !important;
          letter-spacing: -.045em !important;
          line-height: 1.3 !important;
        }
        .services-page .services-intro p {
          font-family: "Inter", "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif !important;
          max-width: 590px !important;
          font-size: 16px !important;
          line-height: 1.6 !important;
        }
      `}</style>
      <header className="services-intro page-hero-banner">
        <div className="services-intro-copy">
          <span className="services-eyebrow">PROGRAM PANTI</span>
          <h1>Layanan dan Pembinaan</h1>
          <p>Berbagai program pengasuhan, pendidikan, dan pendampingan yang dijalankan di Panti Asuhan Aisyiyah II Kadipiro.</p>
        </div>
        <div className="services-intro-mark" aria-hidden="true">
          <i className="bi bi-image" />
        </div>
      </header>

      <div className="service-program-layout">
        <Status state={s}>{(list) => {
          const realPrograms = list.filter(isRealProgram);
          return realPrograms.length
            ? <div className="service-program-groups">
                {KELOMPOK_PROGRAM.map((group, index) => {
                  const programs = realPrograms.filter((item) => group.slugs.includes(item.slug));
                  if (!programs.length) return null;
                  return <section className={`service-program-group service-program-group--${group.id}`} key={group.id} aria-labelledby={`service-group-${group.id}`}>
                    <header className="service-program-group-heading">
                      <span className="services-eyebrow">TAHAP 0{index + 1}</span>
                      <h3 id={`service-group-${group.id}`}>{group.judul}</h3>
                      <p>{group.ringkasan}</p>
                    </header>
                    <ServiceProgramShowcase list={programs} />
                  </section>;
                })}
              </div>
            : <p className="state">Belum ada data layanan.</p>;
        }}</Status>
      </div>

      <section className="service-admission" aria-labelledby="service-admission-title">
        <div className="service-admission-heading">
          <span className="services-eyebrow">INFORMASI PENERIMAAN</span>
          <h2 id="service-admission-title">Informasi Calon Anak Asuh</h2>
          <p>Gambaran kriteria dan berkas awal berdasarkan informasi dari panti.</p>
        </div>
        <div className="service-admission-columns">
          <section className="service-admission-panel" aria-labelledby="service-admission-criteria">
            <h3 id="service-admission-criteria"><i className="bi bi-person-check" aria-hidden="true" /> Kriteria umum</h3>
            <ul className="service-admission-list">
              {KRITERIA_PENERIMAAN.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </section>
          <section className="service-admission-panel" aria-labelledby="service-admission-documents">
            <h3 id="service-admission-documents"><i className="bi bi-folder2-open" aria-hidden="true" /> Berkas awal</h3>
            <ul className="service-admission-list">
              {BERKAS_PENERIMAAN.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </section>
          <section className="service-admission-panel service-admission-contact" aria-labelledby="service-admission-contact-title">
            <h3 id="service-admission-contact-title"><i className="bi bi-chat-dots" aria-hidden="true" /> Informasi lebih lanjut</h3>
            <p>Hubungi panti untuk informasi pendaftaran dan ketentuan layanan.</p>
            <Link to="/kontak" className="service-admission-contact-link">Kontak Kami <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
          </section>
        </div>
        <p className="service-admission-note">Kriteria dan kelengkapan berkas dapat dikonfirmasi langsung kepada panti. Hubungi panti melalui halaman Kontak untuk menanyakan proses penerimaan dan ketentuan kepulangan anak.</p>
      </section>
    </section>
  );
}

function ServiceFacts({ description }) {
  const lines = String(description || "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const facts = lines.map((line) => {
    const separator = line.indexOf(":");
    return separator > 0
      ? {
        label: line.slice(0, separator).trim(),
        value: line.slice(separator + 1).trim().replace(/\bsampai\b/gi, "s.d."),
      }
      : null;
  });

  if (facts.length && facts.every(Boolean)) {
    return <dl className="service-facts">{facts.map((fact) => (
      <div className="service-fact" key={fact.label}>
        <dt>{fact.label}</dt>
        <dd>{fact.value}</dd>
      </div>
    ))}</dl>;
  }

  const paragraphs = String(description || "").split(/\n\s*\n/).map((paragraph) => paragraph.trim()).filter(Boolean);
  return <div className="service-description">{paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>;
}

function Isi({ l }) {
  useTitle(l.nama, l.ringkasan);
  const gambarLayanan = l.gambar || FOTO_PROGRAM_FALLBACK[l.slug];
  const tampilkanJadwal = l.slug === "pendidikan-dan-pembinaan-karakter";
  const galeri = l.slug === "ekstrakurikuler-tapak-suci"
    ? GALERI_TAPAK_SUCI
    : l.slug === "pengembangan-potensi-dan-keterampilan"
      ? GALERI_KETERAMPILAN
      : l.slug === "usaha-ekonomi-produktif-toko-logmart"
        ? GALERI_LOGMART
      : [];
  return (
    <section className="service-detail-page">
      <Link className="service-back-link" to="/layanan"><i className="bi bi-arrow-left" aria-hidden="true" /> Semua layanan</Link>
      <article className="service-detail-card">
        <div className="service-detail-media">
          {gambarLayanan
            ? <MediaImage src={gambarLayanan} alt={l.nama} />
            : <div className="service-image-fallback" aria-hidden="true"><i className="bi bi-book-half" /></div>}
        </div>
        <div className="service-detail-content">
          <span className="services-eyebrow">PROGRAM &amp; PEMBINAAN</span>
          <h1>{l.nama}</h1>
          <p className="service-summary">{l.ringkasan}</p>
          <ServiceFacts description={l.deskripsi} />
          <Link className="service-return-button" to="/layanan">Jelajahi layanan lainnya <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
        </div>
      </article>
      {tampilkanJadwal && <section className="service-schedule" aria-labelledby="service-schedule-title">
        <div className="service-gallery-heading">
          <span className="services-eyebrow">PEMBINAAN MINGGUAN</span>
          <h2 id="service-schedule-title">Jadwal Kegiatan Harian</h2>
          <p>Rangkuman kegiatan ba'da Subuh, Maghrib, dan Isya.</p>
        </div>
        <div className="service-schedule-grid">
          {JADWAL_PEMBINAAN.map((day) => <article className="service-schedule-card" key={day.day}>
            <h3>{day.day}</h3>
            {[['Ba\'da Subuh', day.subuh], ['Ba\'da Maghrib', day.maghrib], ['Ba\'da Isya', day.isya]].map(([period, activity]) => (
              <div className="service-schedule-slot" key={period}>
                <span>{period}</span><p>{activity}</p>
              </div>
            ))}
          </article>)}
        </div>
      </section>}
      {galeri.length > 0 && <section className="service-gallery" aria-label={`Dokumentasi ${l.nama}`}>
        <div className="service-gallery-heading">
          <span className="services-eyebrow">DOKUMENTASI PROGRAM</span>
          <h2>{l.slug === "ekstrakurikuler-tapak-suci" ? "Dokumentasi latihan" : l.slug === "usaha-ekonomi-produktif-toko-logmart" ? "Suasana toko" : "Kegiatan keterampilan"}</h2>
        </div>
        <div className={`service-gallery-grid${galeri.length === 1 ? " is-single" : ""}`}>
          {galeri.map((photo) => <figure className="service-gallery-item" key={photo.src}>
            <img src={photo.src} alt={photo.alt} loading="lazy" />
            <figcaption>{photo.caption}</figcaption>
          </figure>)}
        </div>
        <p className="service-gallery-credit">Foto dokumentasi: Panti Asuhan Yatim Putri 'Aisyiyah II Kadipiro Surakarta.</p>
      </section>}
    </section>
  );
}

export function LayananDetail() {
  const { slug } = useParams();
  const s = useFetch(`/layanan/${slug}/`);
  return <Status state={s}>{(l) => isRealProgram(l)
    ? <Isi l={l} />
    : <p className="state">Data program ini belum tersedia.</p>}</Status>;
}
