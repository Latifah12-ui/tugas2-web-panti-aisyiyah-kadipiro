import { Link } from "react-router-dom";
import { useFetch, useTitle } from "../hooks.js";
import Status from "../components/Status.jsx";
import { AgendaItem, BeritaCard, LayananCard } from "./Cards.jsx";

function Daftar({ path, judul, tautan, children }) {
  const s = useFetch(path);
  return (
    <section>
      <div className="row"><h2>{judul}</h2><Link to={tautan}>Lihat semua →</Link></div>
      <Status state={s}>{(d) => {
        const items = (d.results ?? d).slice(0, 3);
        return items.length ? children(items) : <p className="state">Belum ada data.</p>;
      }}</Status>
    </section>
  );
}

export default function Beranda() {
  const profil = useFetch("/profil/");
  useTitle("Beranda", profil.data?.tagline || profil.data?.tentang);
  return (
    <>
      <Status state={profil} notFound={<p className="state">Informasi profil belum tersedia.</p>}>{(p) => (
        <section className="hero" style={p.gambar_utama ? { backgroundImage: `linear-gradient(#0008,#0008), url(${p.gambar_utama})` } : undefined}>
          <h1>{p.nama}</h1><p>{p.tagline}</p>
          <div className="stats">{p.angka_penting.map((a) => (
            <div key={a.label}><strong>{a.nilai}</strong><span>{a.label}</span></div>))}</div>
        </section>)}
      </Status>
      <Daftar path="/layanan/" judul="Layanan & Program" tautan="/layanan">
        {(items) => <div className="grid">{items.map((l) => <LayananCard key={l.id} l={l} />)}</div>}
      </Daftar>
      <Daftar path="/berita/?page=1" judul="Berita Terbaru" tautan="/berita">
        {(items) => <div className="grid">{items.map((b) => <BeritaCard key={b.id} b={b} />)}</div>}
      </Daftar>
      <Daftar path="/agenda/?waktu=akan-datang" judul="Agenda Mendatang" tautan="/agenda">
        {(items) => <ul className="plain">{items.map((a) => <AgendaItem key={a.id} a={a} />)}</ul>}
      </Daftar>
    </>
  );
}
