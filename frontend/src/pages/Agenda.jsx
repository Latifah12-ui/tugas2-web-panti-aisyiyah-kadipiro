import { useState } from "react";
import { useFetch, useTitle } from "../hooks.js";
import Status from "../components/Status.jsx";
import { AgendaItem } from "./Cards.jsx";

const HARI = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const ZONA_WAKTU = "Asia/Jakarta";

function bagianTanggalJakarta(value) {
  return Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: ZONA_WAKTU,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(value).map(({ type, value: part }) => [type, part]));
}

function kunciTanggal(value) {
  const { year, month, day } = bagianTanggalJakarta(new Date(value));
  return `${year}-${month}-${day}`;
}

function bulanSaatIni() {
  const { year, month } = bagianTanggalJakarta(new Date());
  return { year: Number(year), month: Number(month) };
}

function labelBulan(bulan) {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: ZONA_WAKTU,
    month: "long",
    year: "numeric",
  }).format(new Date(Date.UTC(bulan.year, bulan.month - 1, 15)));
}

function labelTanggal(kunci) {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: ZONA_WAKTU,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${kunci}T12:00:00+07:00`));
}

function formatRingkasTanggal(value) {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: ZONA_WAKTU,
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date(value));
}

function KalenderAgenda() {
  const agenda = useFetch("/agenda/?waktu=akan-datang");
  const [bulan, setBulan] = useState(bulanSaatIni);
  const [tanggalTerpilih, setTanggalTerpilih] = useState(null);
  const bulanAwal = bulanSaatIni();
  const bulanSaatIniDipilih = bulan.year === bulanAwal.year && bulan.month === bulanAwal.month;

  const pilihHariIni = () => {
    const now = new Date();
    const key = kunciTanggal(now);
    const today = bagianTanggalJakarta(now);
    setBulan({ year: Number(today.year), month: Number(today.month) });
    setTanggalTerpilih(key);
  };

  const geserBulan = (delta) => {
    const berikutnya = new Date(Date.UTC(bulan.year, bulan.month - 1 + delta, 1));
    setBulan({ year: berikutnya.getUTCFullYear(), month: berikutnya.getUTCMonth() + 1 });
    setTanggalTerpilih(null);
  };

  return (
    <section className="agenda-page-section">
      <div className="agenda-intro">
        <div>
          <span className="agenda-eyebrow">JADWAL KEGIATAN</span>
          <h2>Ada kegiatan seru yang akan datang</h2>
          <p>Pilih tanggal untuk melihat detail agenda. Semua waktu mengikuti WIB.</p>
        </div>
        <div className="agenda-intro-mark" aria-hidden="true">✦</div>
      </div>
      <Status state={agenda}>{(items) => {
        const agendaPerTanggal = new Map();
        items.forEach((item) => {
          const key = kunciTanggal(item.waktu_mulai);
          agendaPerTanggal.set(key, [...(agendaPerTanggal.get(key) || []), item]);
        });

        const offset = (new Date(Date.UTC(bulan.year, bulan.month - 1, 1)).getUTCDay() + 6) % 7;
        const jumlahHari = new Date(Date.UTC(bulan.year, bulan.month, 0)).getUTCDate();
        const jumlahSel = Math.ceil((offset + jumlahHari) / 7) * 7;
        const sel = Array.from({ length: jumlahSel }, (_, index) => {
          const day = index - offset + 1;
          if (day < 1 || day > jumlahHari) return null;
          const key = `${bulan.year}-${String(bulan.month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          return { day, key, count: agendaPerTanggal.get(key)?.length || 0 };
        });
        const agendaTerpilih = tanggalTerpilih ? agendaPerTanggal.get(tanggalTerpilih) || [] : [];
        const tanggalHariIni = kunciTanggal(new Date());
        const agendaBulanIni = items.filter((item) => {
          const dateParts = bagianTanggalJakarta(new Date(item.waktu_mulai));
          return Number(dateParts.year) === bulan.year && Number(dateParts.month) === bulan.month;
        }).length;
        const agendaTerdekat = items[0];

        return (
          <>
            <div className="calendar">
              <div className="calendar-topline">
                <div>
                  <span className="calendar-kicker">KALENDER AGENDA</span>
                  <h3>{labelBulan(bulan)}</h3>
                </div>
                <div className="calendar-controls">
                  <button className="calendar-today" type="button" onClick={pilihHariIni}>Hari ini</button>
                  <button className="calendar-arrow" type="button" aria-label="Bulan sebelumnya" disabled={bulanSaatIniDipilih} onClick={() => geserBulan(-1)}>‹</button>
                  <button className="calendar-arrow" type="button" aria-label="Bulan berikutnya" onClick={() => geserBulan(1)}>›</button>
                </div>
              </div>
              <div className="calendar-content">
                <div>
                  <div className="calendar-grid" role="group" aria-label={`Kalender agenda ${labelBulan(bulan)}`}>
                    {HARI.map((hari) => <span className="calendar-weekday" key={hari}>{hari}</span>)}
                    {sel.map((cell, index) => cell
                      ? <button
                          type="button"
                          key={cell.key}
                          className={`calendar-day${cell.count ? " has-events" : ""}${cell.key === tanggalHariIni ? " is-today" : ""}${tanggalTerpilih === cell.key ? " selected" : ""}`}
                          aria-label={`${cell.day} ${labelBulan(bulan)}${cell.count ? `, ${cell.count} agenda` : ""}`}
                          aria-pressed={tanggalTerpilih === cell.key}
                          onClick={() => setTanggalTerpilih(cell.key)}
                        >{cell.day}</button>
                      : <span className="calendar-empty" aria-hidden="true" key={`kosong-${bulan.year}-${bulan.month}-${index}`} />)}
                  </div>
                  <div className="calendar-legend">
                    <span><i aria-hidden="true" /> Ada agenda</span>
                    <span>{agendaBulanIni} agenda bulan ini</span>
                  </div>
                </div>

                <aside className="calendar-detail" aria-live="polite">
                  {tanggalTerpilih ? (
                    <>
                      <span className="calendar-detail-label">AGENDA PILIHAN</span>
                      <h4>{labelTanggal(tanggalTerpilih)}</h4>
                      {agendaTerpilih.length
                        ? <ul className="calendar-event-list">{agendaTerpilih.map((item) => (
                            <li key={item.id}>
                              <strong>{item.nama}</strong>
                              <span>{formatRingkasTanggal(item.waktu_mulai)} · {new Intl.DateTimeFormat("id-ID", { timeZone: ZONA_WAKTU, hour: "2-digit", minute: "2-digit" }).format(new Date(item.waktu_mulai))} WIB</span>
                              {item.tempat && <span>{item.tempat}</span>}
                              {item.keterangan && <p>{item.keterangan}</p>}
                            </li>
                          ))}</ul>
                        : <p className="calendar-no-event">Belum ada kegiatan di tanggal ini. Coba pilih tanggal lain yang bertanda.</p>}
                    </>
                  ) : agendaTerdekat ? (
                    <>
                      <span className="calendar-detail-label">AGENDA TERDEKAT</span>
                      <h4>{agendaTerdekat.nama}</h4>
                      <p className="calendar-next-date">{formatRingkasTanggal(agendaTerdekat.waktu_mulai)}</p>
                      {agendaTerdekat.tempat && <p className="calendar-next-place">{agendaTerdekat.tempat}</p>}
                      <button className="calendar-show-date" type="button" onClick={() => {
                        const parts = bagianTanggalJakarta(new Date(agendaTerdekat.waktu_mulai));
                        setBulan({ year: Number(parts.year), month: Number(parts.month) });
                        setTanggalTerpilih(kunciTanggal(agendaTerdekat.waktu_mulai));
                      }}>Lihat di kalender <span aria-hidden="true">→</span></button>
                    </>
                  ) : (
                    <>
                      <span className="calendar-detail-label">AGENDA TERDEKAT</span>
                      <div className="calendar-empty-icon" aria-hidden="true">☀</div>
                      <h4>Belum ada agenda</h4>
                      <p className="calendar-no-event">Jadwal kegiatan berikutnya akan muncul di sini.</p>
                    </>
                  )}
                </aside>
              </div>
            </div>

            <div className="agenda-list-heading">
              <div>
                <span className="agenda-eyebrow">JANGAN LEWATKAN</span>
                <h3>Agenda mendatang</h3>
              </div>
              <span className="agenda-count">{items.length} kegiatan</span>
            </div>
            {items.length
              ? <ul className="plain upcoming-agenda-list">{items.map((item) => <AgendaItem key={item.id} a={item} />)}</ul>
              : <div className="agenda-empty-state">
                  <div aria-hidden="true">✦</div>
                  <strong>Belum ada agenda mendatang</strong>
                  <p>Silakan cek kembali nanti untuk melihat kegiatan terbaru.</p>
                </div>}
          </>
        );
      }}</Status>
    </section>
  );
}

function Bagian({ judul, waktu }) {
  const s = useFetch(`/agenda/?waktu=${waktu}`);
  return (<section><h2>{judul}</h2>
    <Status state={s}>{(list) => list.length
      ? <ul className="plain">{list.map((a) => <AgendaItem key={a.id} a={a} />)}</ul>
      : <p className="state">Belum ada agenda.</p>}</Status></section>);
}

export default function Agenda() {
  useTitle("Agenda", "Agenda kegiatan panti asuhan, mendatang dan yang sudah terlaksana.");
  return (<><h1>Agenda Kegiatan</h1><KalenderAgenda /><Bagian judul="Kenangan kegiatan" waktu="selesai" /></>);
}
