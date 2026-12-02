import { Link, useParams, useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { useFetch, useTitle } from "../hooks.js";
import Status, { fmtTanggal } from "../components/Status.jsx";
import { BeritaCard } from "./Cards.jsx";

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
  return (<>
    <h1>Berita</h1>
    <form className="search" onSubmit={(e) => { e.preventDefault(); go({ q: input.trim(), page: 1 }); }}>
      <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Cari berita…" aria-label="Cari berita" />
      <button>Cari</button>
    </form>
    <Status state={s}>{(d) => d.results.length ? (<>
      <div className="grid">{d.results.map((b) => <BeritaCard key={b.id} b={b} />)}</div>
      <div className="pager">
        <button disabled={!d.previous} onClick={() => go({ q, page: page - 1 })}>← Sebelumnya</button>
        <span>Halaman {page}</span>
        <button disabled={!d.next} onClick={() => go({ q, page: page + 1 })}>Berikutnya →</button>
      </div></>) : <p className="state">Tidak ada berita{q && ` untuk “${q}”`}.</p>}
    </Status></>);
}

function Isi({ b }) {
  useTitle(b.judul, b.ringkasan);
  const lain = useFetch("/berita/?page=1").data?.results.filter((x) => x.slug !== b.slug).slice(0, 3) || [];
  return (<article>
    <small>{fmtTanggal(b.tanggal_terbit)}</small><h1>{b.judul}</h1>
    {b.gambar_sampul && <img className="cover" src={b.gambar_sampul} alt={b.judul} />}
    <p className="pre">{b.isi}</p>
    {lain.length > 0 && <><h2>Berita lainnya</h2>
      <div className="grid">{lain.map((x) => <BeritaCard key={x.id} b={x} />)}</div></>}
    <p><Link to="/berita">← Semua berita</Link></p>
  </article>);
}

export function BeritaDetail() {
  const { slug } = useParams();
  const s = useFetch(`/berita/${slug}/`);
  return <Status state={s}>{(b) => <Isi b={b} />}</Status>;
}
