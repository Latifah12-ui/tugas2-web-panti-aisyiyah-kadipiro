import { useFetch, useTitle } from "../hooks.js";
import Status from "../components/Status.jsx";
import { AgendaItem } from "./Cards.jsx";

function Bagian({ judul, waktu }) {
  const s = useFetch(`/agenda/?waktu=${waktu}`);
  return (<section><h2>{judul}</h2>
    <Status state={s}>{(list) => list.length
      ? <ul className="plain">{list.map((a) => <AgendaItem key={a.id} a={a} />)}</ul>
      : <p className="state">Belum ada agenda.</p>}</Status></section>);
}

export default function Agenda() {
  useTitle("Agenda", "Agenda kegiatan panti asuhan, mendatang dan yang sudah terlaksana.");
  return (<><h1>Agenda</h1><Bagian judul="Akan datang" waktu="akan-datang" />
    <Bagian judul="Sudah terlaksana" waktu="selesai" /></>);
}
