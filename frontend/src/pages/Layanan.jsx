import { Link, useParams } from "react-router-dom";
import { useFetch, useTitle } from "../hooks.js";
import Status from "../components/Status.jsx";
import { LayananCard } from "./Cards.jsx";

const GALERI_TAPAK_SUCI = [
  { src: "/layanan/tapak-suci/latihan-2.jpeg", alt: "Peserta bersiap mengikuti latihan Tapak Suci", caption: "Persiapan latihan di aula panti." },
  { src: "/layanan/tapak-suci/latihan-3.jpeg", alt: "Peserta mengikuti rangkaian latihan Tapak Suci", caption: "Peserta mengikuti latihan bersama." },
  { src: "/layanan/tapak-suci/latihan-4.jpeg", alt: "Latihan Tapak Suci di aula", caption: "Suasana latihan di aula." },
  { src: "/layanan/tapak-suci/latihan-5.jpeg", alt: "Peserta berlatih bersama", caption: "Kegiatan olahraga dan pembinaan." },
];

export function Layanan() {
  useTitle("Layanan & Program", "Layanan dan program pembinaan Panti Asuhan Aisyiyah II Kadipiro.");
  const s = useFetch("/layanan/");

  return (
    <section className="services-page">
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

      <div className="services-section-heading">
        <div>
          <span className="services-eyebrow">PROGRAM KAMI</span>
          <h2>Ruang tumbuh dan belajar</h2>
        </div>
        <p>Setiap program mendukung tumbuh kembang, pendidikan, dan kemandirian.</p>
      </div>

      <Status state={s}>{(list) => list.length
        ? <div className="services-grid">{list.map((l) => <LayananCard key={l.id} l={l} />)}</div>
        : <p className="state">Belum ada data layanan.</p>}</Status>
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

  return <p className="service-description">{description}</p>;
}

function Isi({ l }) {
  useTitle(l.nama, l.ringkasan);
  const galeri = l.slug === "ekstrakurikuler-tapak-suci" ? GALERI_TAPAK_SUCI : [];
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
      {galeri.length > 0 && <section className="service-gallery" aria-label="Dokumentasi latihan Tapak Suci">
        <div className="service-gallery-heading">
          <span className="services-eyebrow">KEGIATAN RUTIN</span>
          <h2>Dokumentasi latihan</h2>
        </div>
        <div className="service-gallery-grid">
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
  return <Status state={s}>{(l) => <Isi l={l} />}</Status>;
}
