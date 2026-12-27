import { Link, useParams, useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { useFetch, useTitle } from "../hooks.js";
import Status, { fmtTanggal } from "../components/Status.jsx";
import { BeritaCard } from "./Cards.jsx";

const DOKUMENTASI = {
  "pembelajaran-ibadah-dan-akhlaq-perkuat-aqidah-islamiyah": {
    heading: "Suasana pembelajaran ibadah dan akhlaq",
    photos: [
      {
        src: "/berita/pembelajaran-ibadah-dan-akhlaq/narasumber.jpeg",
        alt: "Narasumber menyampaikan materi pembelajaran",
        caption: "Narasumber: Hj. Hindun Zulaikha.",
      },
      {
        src: "/berita/pembelajaran-ibadah-dan-akhlaq/suasana-belajar-1.jpeg",
        alt: "Suasana pembelajaran ibadah dan akhlaq",
        caption: "Para peserta mengikuti pembelajaran bersama.",
      },
      {
        src: "/berita/pembelajaran-ibadah-dan-akhlaq/suasana-belajar-2.jpeg",
        alt: "Peserta menyimak materi pembelajaran",
        caption: "Suasana kegiatan pembelajaran.",
      },
    ],
  },
  "doa-bersama-dan-berbagi-kebahagiaan-bersama-shoja-corporation": {
    heading: "Kebersamaan bersama Shoja Corporation",
    layout: "news-gallery-three",
    photos: [
      {
        src: "/berita/shoja-doa-bersama/kebersamaan-1.jpeg",
        alt: "Peserta dan pendamping mengikuti acara bersama",
        caption: "Kebersamaan peserta dan pendamping acara.",
      },
      {
        src: "/berita/shoja-doa-bersama/kebersamaan-2.jpeg",
        alt: "Peserta dan pendamping berfoto bersama",
        caption: "Dokumentasi bersama seusai kegiatan.",
      },
      {
        src: "/berita/shoja-doa-bersama/kebersamaan-3.jpeg",
        alt: "Peserta berfoto dalam acara berbagi kebahagiaan",
        caption: "Momen berbagi kebahagiaan bersama.",
      },
    ],
  },
  "penyuluhan-kesehatan-bersama-rotary-club": {
    heading: "Penyuluhan kesehatan bersama",
    layout: "news-gallery-single",
    photos: [
      {
        src: "/berita/dokumentasi-kegiatan/rotary-audiens.jpeg",
        alt: "Suasana penyuluhan kesehatan di panti",
        caption: "Suasana kegiatan bersama peserta.",
      },
    ],
  },
  "mengenal-tokoh-muhammadiyah-di-lingkungan-desa": {
    heading: "Mengenal tokoh Muhammadiyah",
    layout: "news-gallery-single",
    photos: [
      {
        src: "/berita/dokumentasi-kegiatan/tokoh-muhammadiyah-2.jpeg",
        alt: "Dokumentasi bersama tokoh Muhammadiyah di lingkungan desa",
        caption: "Dokumentasi bersama seusai kegiatan.",
      },
    ],
  },
};

export function Berita() {
  useTitle("Berita", "Berita dan kegiatan terbaru panti asuhan.");
  const [params, setParams] = useSearchParams();
  const page = Number(params.get("page") || 1);
  const q = params.get("q") || "";
  const [input, setInput] = useState(q);
  useEffect(() => setInput(q), [q]);
  const qs = new URLSearchParams({ page });
  if (q) qs.set("search", q);
  const s = useFetch(`/berita/?${qs}`);
  const go = (next) => {
    const p = {}; if (next.q) p.q = next.q; if (next.page > 1) p.page = next.page;
    setParams(p);
  };
  return (
    <section className="recent-news section berita-page">
      <div className="container">
        <h1>Berita</h1>
        <form className="search" onSubmit={(e) => { e.preventDefault(); go({ q: input.trim(), page: 1 }); }}>
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Cari berita…" aria-label="Cari berita" />
          <button>Cari</button>
        </form>
        <Status state={s}>{(d) => d.results.length ? (<>
          <div className="row g-4">{d.results.map((b) => <div className="col-lg-4 col-md-6 col-12" key={b.id}><BeritaCard b={b} /></div>)}</div>
          <div className="pager">
            <button disabled={!d.previous} onClick={() => go({ q, page: page - 1 })}>← Sebelumnya</button>
            <span>Halaman {page}</span>
            <button disabled={!d.next} onClick={() => go({ q, page: page + 1 })}>Berikutnya →</button>
          </div></>) : <p className="state">Tidak ada berita{q && ` untuk “${q}”`}.</p>}
        </Status>
      </div>
    </section>
  );
}

function Isi({ b }) {
  useTitle(b.judul, b.ringkasan);
  const lain = useFetch("/berita/?page=1").data?.results.filter((x) => x.slug !== b.slug).slice(0, 3) || [];
  const dokumentasi = DOKUMENTASI[b.slug];
  const lines = String(b.isi || "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const facts = dokumentasi ? lines.flatMap((line) => {
    const separator = line.indexOf(":");
    return separator > 0 ? [{ label: line.slice(0, separator), value: line.slice(separator + 1).trim() }] : [];
  }) : [];
  const paragraphs = dokumentasi
    ? lines.filter((line) => !line.includes(":"))
    : String(b.isi || "").split(/\n\s*\n/).map((line) => line.trim()).filter(Boolean);

  return <>
    <article className="news-detail-page">
      <Link className="news-back-link" to="/berita"><i className="bi bi-arrow-left" aria-hidden="true" /> Semua berita</Link>
      <header className="news-article-header">
        <span className="news-article-kicker">KABAR PANTI</span>
        <h1>{b.judul}</h1>
        <time dateTime={b.tanggal_terbit}>{fmtTanggal(b.tanggal_terbit)}</time>
      </header>
      {b.gambar_sampul && <img className="news-detail-cover" src={b.gambar_sampul} alt={b.judul} />}
      <div className="news-article-body">
        {b.ringkasan && <p className="news-detail-lead">{b.ringkasan}</p>}
        <div className="news-story-copy">
          {paragraphs.map((paragraph, index) => <p className="pre" key={index}>{paragraph}</p>)}
        </div>
        {facts.length > 0 && <dl className="news-facts">
          {facts.map((fact) => <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>)}
        </dl>}
      </div>
      {dokumentasi && <section className={`news-gallery ${dokumentasi.layout || ""}`} aria-label="Dokumentasi kegiatan">
        <div className="news-gallery-heading"><span className="news-article-kicker">MOMEN KEGIATAN</span><h2>{dokumentasi.heading || "Dokumentasi kegiatan"}</h2></div>
        <div className="news-gallery-grid">
          {dokumentasi.photos.map((photo) => <figure className="news-gallery-item" key={photo.src}>
            <img src={photo.src} alt={photo.alt} loading="lazy" />
            <figcaption>{photo.caption}</figcaption>
          </figure>)}
        </div>
        <p className="news-photo-credit">Foto dokumentasi: Panti Asuhan Yatim Putri 'Aisyiyah II Kadipiro Surakarta{b.slug === "doa-bersama-dan-berbagi-kebahagiaan-bersama-shoja-corporation" ? " dan Shoja Corporation" : ""}.</p>
      </section>}
    </article>
    {lain.length > 0 && <section className="news-related"><h2>Berita lainnya</h2>
      <div className="grid">{lain.map((x) => <BeritaCard key={x.id} b={x} />)}</div>
    </section>}
  </>;
}

export function BeritaDetail() {
  const { slug } = useParams();
  const s = useFetch(`/berita/${slug}/`);
  return <Status state={s}>{(b) => <Isi b={b} />}</Status>;
}
