import { useFetch, useTitle } from "../hooks.js";
import Status from "../components/Status.jsx";

export default function Profil() {
  const profil = useFetch("/profil/");
  const pengurus = useFetch("/pengurus/");
  useTitle("Profil", profil.data?.tentang);
  return (
    <>
      <h1>Profil</h1>
      <Status state={profil} notFound={<p className="state">Informasi profil belum tersedia.</p>}>{(p) => (<>
        <h2>Tentang</h2><p className="pre">{p.tentang}</p>
        <h2>Sejarah</h2><p className="pre">{p.sejarah}</p>
        <h2>Visi</h2><p className="pre">{p.visi}</p>
        <h2>Misi</h2><ol>{p.misi_list.map((m, i) => <li key={i}>{m}</li>)}</ol>
      </>)}</Status>
      <h2>Pengurus</h2>
      <Status state={pengurus}>{(list) => list.length ? (
        <div className="grid">{list.map((o) => (
          <div className="card" key={o.id}>
            {o.foto && <img src={o.foto} alt={o.nama} loading="lazy" />}
            <h3>{o.nama}</h3><p>{o.jabatan}<br /><small>Periode {o.periode}</small></p>
          </div>))}</div>) : <p className="state">Belum ada data.</p>}
      </Status>
    </>
  );
}
