import { useParams } from "react-router-dom";
import { useFetch, useTitle } from "../hooks.js";
import Status from "../components/Status.jsx";
import { LayananCard } from "./Cards.jsx";

export function Layanan() {
  useTitle("Layanan & Program", "Daftar layanan dan program panti asuhan.");
  const s = useFetch("/layanan/");
  return (<><h1>Layanan & Program</h1>
    <Status state={s}>{(list) => list.length
      ? <div className="grid">{list.map((l) => <LayananCard key={l.id} l={l} />)}</div>
      : <p className="state">Belum ada data.</p>}</Status></>);
}

function Isi({ l }) {
  useTitle(l.nama, l.ringkasan);
  return (<article><h1>{l.nama}</h1>{l.gambar && <img className="cover" src={l.gambar} alt={l.nama} />}
    <p className="pre">{l.deskripsi}</p></article>);
}

export function LayananDetail() {
  const { slug } = useParams();
  const s = useFetch(`/layanan/${slug}/`);
  return <Status state={s}>{(l) => <Isi l={l} />}</Status>;
}
