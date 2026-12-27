import { Link, useParams } from "react-router-dom";
import { useFetch, useTitle } from "../hooks.js";
import Status from "../components/Status.jsx";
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
  { day: "Senin", subuh: "Muroja'ah hafalan ¼ juz (28–30); dzikir pagi", maghrib: "Komunikasi dan kedisiplinan", isya: "Talaqi hafalan (ziyadah); belajar mandiri" },
  { day: "Selasa", subuh: "Muroja'ah hafalan ¼ juz (28–30); dzikir pagi", maghrib: "Ke-'Aisyiyahan", isya: "Tahsin (pekan 1, 2, dan 3); belajar mandiri" },
  { day: "Rabu", subuh: "Muroja'ah hafalan ¼ juz (28–30); dzikir pagi", maghrib: "Fiqih wanita", isya: "Talaqi hafalan (ziyadah); belajar mandiri" },
  { day: "Kamis", subuh: "Muroja'ah hafalan ¼ juz (28–30); dzikir pagi", maghrib: "Terjemahan Al-Qur'an", isya: "Talaqi hafalan (ziyadah); belajar mandiri" },
  { day: "Jumat", subuh: "Muroja'ah hafalan ¼ juz (28–30); dzikir pagi", maghrib: "Pengajian jamaah Masjid 'Aisyiyah", isya: "Belajar mandiri" },
  { day: "Sabtu", subuh: "Muroja'ah hafalan ¼ juz (28–30); dzikir pagi", maghrib: "Himpunan Putusan Tarjih", isya: "Tapak Suci (pekan 1, 2, dan 3); nonton film Islami" },
  { day: "Ahad", subuh: "Dzikir pagi; pengajian Ahad pagi", maghrib: "Aqidah dan akhlaq", isya: "Tilawah kelompok halaqah; belajar mandiri" },
];

function ServiceProgramShowcase({ list }) {
  const [featured, ...rest] = list;
  const media = (item, className) => item.gambar
    ? <img className={className} src={item.gambar} alt={item.nama} loading="lazy" />
    : <div className="service-image-fallback" aria-hidden="true"><i className="bi bi-book-half" /></div>;
  return (
    <div className="featured-programs-wrapper">
      <div className="programs-showcase">
        <Link className="program-card featured-program" to={`/layanan/${featured.slug}`}>
          <div className="card-image">{media(featured, "img-fluid")}</div>
          <div className="card-content">
            <div className="program-category">Program</div>
            <h3>{featured.nama}</h3>
            <p>{featured.ringkasan}</p>
            <div className="card-footer"><span className="learn-more">Lihat program</span></div>
          </div>
        </Link>
        {rest.length > 0 && <div className="programs-list">
          {rest.map((item) => (
            <Link className="program-item" to={`/layanan/${item.slug}`} key={item.id}>
              <div className="item-visual">{media(item, "img-fluid")}</div>
              <div className="item-details"><div className="item-category">Program</div><h4>{item.nama}</h4><p>{item.ringkasan}</p><div className="item-info"><span>Lihat program</span></div></div>
              <div className="item-action"><i className="bi bi-arrow-right-circle" aria-hidden="true" /></div>
            </Link>
          ))}
        </div>}
      </div>
    </div>
  );
}

export function Layanan() {
  useTitle("Layanan & Program", "Layanan dan program pembinaan Panti Asuhan Aisyiyah II Kadipiro.");
  const s = useFetch("/layanan/");

  return (
    <section className="services-page featured-programs section">
      <header className="services-intro">
        <div className="services-intro-copy">
          <span className="services-eyebrow">PROGRAM PANTI</span>
          <h1>Layanan dan pembinaan</h1>
          <p>Berbagai program pengasuhan, pendidikan, dan pendampingan yang dijalankan di Panti Asuhan Aisyiyah II Kadipiro.</p>
        </div>
        <div className="services-intro-mark" aria-hidden="true">
          <i className="bi bi-heart-pulse-fill" />
        </div>
      </header>

      <div className="services-section-heading section-title">
        <div>
          <span className="services-eyebrow">PROGRAM KAMI</span>
          <h2>Ruang tumbuh dan belajar</h2>
        </div>
        <p>Setiap program mendukung tumbuh kembang, pendidikan, dan kemandirian.</p>
      </div>

      <Status state={s}>{(list) => {
        const realPrograms = list.filter(isRealProgram);
        return realPrograms.length
          ? <ServiceProgramShowcase list={realPrograms} />
          : <p className="state">Belum ada data layanan.</p>;
      }}</Status>
    </section>
  );
}

function ServiceFacts({ description }) {
  const lines = String(description || "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const facts = lines.map((line) => {
    const separator = line.indexOf(":");
    return separator > 0
      ? { label: line.slice(0, separator).trim(), value: line.slice(separator + 1).trim() }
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
          {l.gambar
            ? <img src={l.gambar} alt={l.nama} />
            : <div className="service-image-fallback" aria-hidden="true"><i className="bi bi-book-half" /></div>}
          <span>LAYANAN PANTI</span>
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
          <h2 id="service-schedule-title">Jadwal kegiatan harian</h2>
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
