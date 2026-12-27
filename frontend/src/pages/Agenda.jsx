import { useState } from "react";
import { useFetch, useTitle } from "../hooks.js";
import Status from "../components/Status.jsx";

const GAYA = `
.agp, .agp *, .agp *::before, .agp *::after { box-sizing: border-box; }
.myschool-page .agp { width: 100%; max-width: 1040px; margin: 0 auto; padding: 32px 24px 56px; color: #33402a; font-size: 16px; line-height: 1.6; overflow-wrap: anywhere; }
.myschool-page .agp h1, .myschool-page .agp h2, .myschool-page .agp h3, .myschool-page .agp h4 { margin: 0; color: #14472a; font-family: "Raleway", sans-serif; font-weight: 800; line-height: 1.3; }
.myschool-page .agp h1 { margin-bottom: 24px; font-size: 28px; }
.myschool-page .agp p { margin: 0; }

.agp-intro { padding: 24px; border-radius: 16px; background: #14472a; color: #fff; }
.myschool-page .agp .agp-intro h2 { margin: 4px 0; color: #fff; font-size: 22px; }
.agp-intro-mark { display: none; }
.agp-eyebrow, .agp-calendar-kicker, .agp-calendar-detail-label { display: block; font-size: 14px; font-weight: 700; color: #1c7a3f; }
.agp-intro .agp-eyebrow { color: #ffdd57; }

.agp-calendar { margin-top: 24px; padding: 24px; border: 1px solid #dfe7e1; border-radius: 16px; background: #fff; }
.agp-calendar-topline { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 16px; }
.myschool-page .agp .agp-calendar-topline h3 { font-size: 22px; }
.agp-calendar-controls { display: flex; gap: 8px; }
.agp-calendar-controls button { min-width: 40px; height: 40px; padding: 0 14px; border: 1px solid #cfdcd2; border-radius: 999px; background: #fff; color: #14472a; font-weight: 700; }
.agp-calendar-controls button:disabled { opacity: .35; }
.agp-calendar-content { display: grid; grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); gap: 24px; align-items: stretch; }
.agp-calendar-grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px; text-align: center; }
.agp-calendar-weekday { padding: 4px 0; font-size: 14px; font-weight: 700; }
.agp .calendar-day { width: 100%; height: 44px; padding: 0; border: 2px solid transparent; border-radius: 10px; background: #f1f4f1; color: #33402a; font-size: 15px; font-weight: 600; }
.agp .calendar-day.has-events { background: #ffdd57; color: #14472a; font-weight: 800; }
.agp .calendar-day.is-today { border-color: #1c7a3f; }
.agp .calendar-day.selected { background: #14472a; color: #fff; }
.agp button:focus-visible { outline: 3px solid #1c7a3f; outline-offset: 2px; }
.agp-calendar-legend { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px; margin-top: 12px; font-size: 14px; }
.agp-calendar-legend i { display: inline-block; width: 12px; height: 12px; margin-right: 4px; border-radius: 3px; background: #ffdd57; }
.agp-calendar-detail { min-width: 0; padding: 20px; border-radius: 12px; background: #fff4c7; }
.myschool-page .agp .agp-calendar-detail h4 { margin: 8px 0; font-size: 18px; }
.agp-calendar-event-list { max-height: 260px; margin: 0; padding: 0; overflow-y: auto; list-style: none; }
.agp-calendar-event-list li { display: grid; margin-bottom: 14px; }
.agp-calendar-show-date { margin-top: 12px; padding: 8px 18px; border: 0; border-radius: 999px; background: #14472a; color: #fff; font-weight: 700; }

.agp-list-heading { display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 12px; margin: 40px 0 16px; }
.myschool-page .agp .agp-list-heading h3, .myschool-page .agp .agp-past h2 { font-size: 22px; }
.agp-count { padding: 4px 14px; border-radius: 999px; background: #e5f0e8; font-size: 14px; font-weight: 700; }
.agp-past { margin-top: 40px; }
.myschool-page .agp .agp-past h2 { margin-bottom: 16px; }
.myschool-page .agp .agp-cards { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; margin: 0; padding: 0; list-style: none; }
.agp-card { display: flex; align-items: flex-start; gap: 16px; height: 100%; margin: 0; padding: 16px; border: 1px solid #dfe7e1; border-radius: 16px; background: #fff; }
.agp-date { display: flex; flex: none; flex-direction: column; align-items: center; justify-content: center; width: 80px; height: 80px; border-radius: 12px; background: #14472a; color: #fff; line-height: 1.2; }
.agp-date strong { font-size: 26px; color: #ffdd57; }
.agp-date span { font-size: 13px; text-align: center; }
.agp-body { flex: 1; min-width: 0; }
.myschool-page .agp .agp-body h3 { margin-bottom: 6px; font-size: 18px; }
.agp-body p { font-size: 15px; }
.myschool-page .agp .agp-body .agp-note { margin-top: 8px; }
.agp-empty-state { padding: 24px; border: 1px dashed #cfdcd2; border-radius: 16px; text-align: center; }

@media (max-width: 767px) {
  .agp-calendar-content { grid-template-columns: minmax(0, 1fr); }
  .myschool-page .agp .agp-cards { grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 480px) {
  .myschool-page .agp { padding: 24px 16px 40px; }
  .myschool-page .agp h1 { font-size: 24px; }
  .agp-intro, .agp-calendar { padding: 16px; }
  .agp-calendar-grid { gap: 3px; }
  .agp .calendar-day { height: 40px; }
  .agp-card { gap: 12px; }
  .agp-date { width: 68px; height: 72px; }
}
/* Tampilan formal dan perbaikan jarak dari gaya global */
.myschool-page section.agp { max-width: 960px !important; margin: 0 auto !important; padding: 32px 24px 56px !important; }
.myschool-page .agp section { margin-left: 0 !important; margin-right: 0 !important; padding: 0 !important; }
.myschool-page .agp .agp-lead { margin: -16px 0 24px; color: #5b6660; }
.myschool-page .agp h1, .myschool-page .agp h2, .myschool-page .agp h3, .myschool-page .agp h4 { font-weight: 700; color: #1f2a24; }
.myschool-page .agp .agp-calendar { margin-top: 0; border-radius: 8px; }
.myschool-page .agp .agp-calendar-controls button, .myschool-page .agp .agp-calendar-show-date { border: 1px solid #cfd6d1; border-radius: 6px; box-shadow: none; }
.myschool-page .agp .agp-calendar-show-date { background: #14472a; border-color: #14472a; }
.myschool-page .agp .calendar-day { border-radius: 4px; background: transparent; box-shadow: none; font-weight: 500; }
.myschool-page .agp .calendar-day.has-events { background: #e3eee7; color: #14472a; font-weight: 700; }
.myschool-page .agp .calendar-day.is-today { border: 1px solid #14472a; }
.myschool-page .agp .calendar-day.selected { background: #14472a; color: #fff; }
.agp .agp-calendar-legend i { background: #e3eee7; border: 1px solid #14472a; border-radius: 2px; }
.agp .agp-calendar-detail { border-left: 3px solid #14472a; border-radius: 4px; background: #f6f8f6; }
.agp .agp-calendar-detail-label { color: #5b6660; font-weight: 600; }
.agp .agp-count { padding: 0; background: none; font-weight: 500; color: #5b6660; }
.myschool-page .agp .agp-past { margin-top: 40px !important; }
.myschool-page .agp .agp-cards { grid-template-columns: minmax(0, 1fr); gap: 0; border-top: 1px solid #dfe5e1; }
.agp .agp-card { padding: 16px 0; border: 0; border-bottom: 1px solid #dfe5e1; border-radius: 0; background: transparent; }
.agp .agp-date { border: 1px solid #dfe5e1; border-radius: 6px; background: #f6f8f6; color: #5b6660; }
.agp .agp-date strong { color: #14472a; }
.agp .agp-empty-state { border-radius: 8px; }
@media (max-width: 480px) { .myschool-page section.agp { padding: 24px 16px 40px !important; } }
.myschool-page .agp .agp-calendar-detail h4 { margin: 4px 0 12px; font-size: 18px; font-weight: 700 !important; }
.myschool-page .agp .agp-calendar-event-list { max-height: none; overflow: visible; }
.myschool-page .agp .agp-calendar-event-list li { display: grid; gap: 2px; margin: 0; padding: 12px 0; border-top: 1px solid #dfe5e1; font-size: 15px; line-height: 1.5; }
.myschool-page .agp .agp-calendar-event-list li:last-child { padding-bottom: 0; }
.myschool-page .agp .agp-calendar-event-list .agp-jam { color: #14472a; font-weight: 600; }
.myschool-page .agp .agp-calendar-event-list p { margin: 4px 0 0; color: #5b6660; }

.myschool-page section.agp { max-width: 1120px !important; padding-top: 42px !important; }
.agp-page-heading { position: relative; min-height: 210px; display: flex; flex-direction: column; justify-content: center; margin-bottom: 30px; padding: 36px 42px; overflow: hidden; border: 1px solid rgba(255,255,255,.12); border-radius: 26px; background: radial-gradient(circle at 84% 22%, rgba(255,221,87,.19), transparent 24%), linear-gradient(118deg, #103c26 0%, #155b36 53%, #237345 100%); box-shadow: 0 18px 42px rgba(20,71,42,.18); }
.agp-page-heading::after { position: absolute; top: -92px; right: 4%; width: 290px; height: 290px; border: 1px solid rgba(255,255,255,.22); border-radius: 50%; box-shadow: 0 0 0 32px rgba(255,255,255,.045), 0 0 0 68px rgba(255,255,255,.035); content: ""; pointer-events: none; }
.agp-page-heading::before { position: absolute; right: 12%; bottom: -74px; width: 170px; height: 170px; border-radius: 50%; background: rgba(255,221,87,.14); content: ""; filter: blur(1px); pointer-events: none; }
.agp-page-heading > * { position: relative; z-index: 1; }
.myschool-page .agp .agp-page-heading h1 { margin: 8px 0 9px; color: #fff; font-size: clamp(34px, 5vw, 52px); letter-spacing: -.045em; }
.agp-page-heading p { max-width: 590px; color: rgba(255,255,255,.82); font-size: 16px; }
.agp-page-kicker { display: inline-flex; align-items: center; gap: 9px; color: #ffdd57; font-size: 11px; font-weight: 850; letter-spacing: .16em; text-transform: uppercase; }
.agp-page-kicker i { display: grid; width: 32px; height: 32px; place-items: center; border: 1px solid rgba(255,221,87,.45); border-radius: 11px; background: rgba(255,221,87,.12); font-size: 16px; }
.agp-page-kicker i { font-size: 16px; }
.agp-lead { display: flex; align-items: center; gap: 9px; margin: 0 0 14px !important; color: #68786e; font-size: 14px; }
.agp-lead::before { width: 8px; height: 8px; flex: none; border-radius: 50%; background: #1c7a3f; box-shadow: 0 0 0 4px #e4f1e7; content: ""; }
.myschool-page .agp .agp-calendar { margin-top: 0; padding: 27px; border: 1px solid #e1eae3; border-radius: 22px; background: #fff; box-shadow: 0 14px 38px rgba(20,71,42,.085); }
.agp-calendar-topline { margin-bottom: 22px; }
.myschool-page .agp .agp-calendar-topline h3 { color: #183f29; font-size: 24px; letter-spacing: -.025em; text-transform: capitalize; }
.agp-calendar-controls { align-items: center; }
.agp-calendar-controls button { min-height: 42px; transition: transform .18s ease, background .18s ease, border-color .18s ease; }
.agp-calendar-controls button:hover:not(:disabled) { transform: translateY(-1px); border-color: #1c7a3f; background: #eff8f1; }
.agp-calendar-controls .agp-calendar-today { padding-inline: 17px; border-color: #1c7a3f; background: #1c7a3f; color: #fff; }
.agp-calendar-controls .agp-calendar-today:hover:not(:disabled) { background: #14472a; }
.agp-calendar-content { gap: 28px; }
.agp-calendar-weekday { padding: 8px 0; color: #77847b; font-size: 12px; font-weight: 800; letter-spacing: .04em; text-transform: uppercase; }
.agp .calendar-day { height: 46px; border: 1px solid transparent; border-radius: 13px; background: #f5f8f5; color: #3e5144; font-weight: 650; transition: transform .16s ease, background .16s ease, box-shadow .16s ease; }
.agp .calendar-day:hover { transform: translateY(-2px); border-color: #cfe3d4; background: #edf6ef; box-shadow: 0 5px 12px rgba(20,71,42,.08); }
.agp .calendar-day.has-events { border-color: #b7d8c0; background: #dff0e3; color: #145a32; font-weight: 800; }
.agp .calendar-day.has-events:hover { background: #d6ebdc; }
.agp .calendar-day.is-today { box-shadow: inset 0 0 0 1px #1c7a3f; }
.agp .calendar-day.selected, .agp .calendar-day.selected:hover { border-color: #14472a; background: #14472a; color: #ffdd57; box-shadow: 0 7px 16px rgba(20,71,42,.24); }
.agp-calendar-legend { align-items: center; color: #718076; font-size: 12px; }
.agp-calendar-legend i { width: 10px; height: 10px; border: 0; border-radius: 50%; background: #4eaa6c; }
.agp .agp-calendar-detail { position: relative; padding: 24px; overflow: hidden; border: 1px solid #dfe9d7; border-left: 0; border-radius: 18px; background: linear-gradient(145deg, #f4f8e9 0%, #fff9e5 100%); }
.agp .agp-calendar-detail::after { position: absolute; right: -32px; bottom: -42px; width: 130px; height: 130px; border: 1px solid rgba(28,122,63,.12); border-radius: 50%; box-shadow: 0 0 0 18px rgba(28,122,63,.035); content: ""; pointer-events: none; }
.agp .agp-calendar-detail > * { position: relative; z-index: 1; }
.agp .agp-calendar-detail h4 { margin: 7px 0 10px; color: #183f29; font-size: 20px; }
.agp-calendar-detail-label { color: #1c7a3f; font-size: 11px; font-weight: 800; letter-spacing: .11em; text-transform: uppercase; }
.agp-calendar-next-date, .agp-calendar-next-place { display: flex; align-items: center; gap: 8px; color: #52665a; font-size: 14px; }
.agp-calendar-next-date::before { content: "◷"; color: #1c7a3f; font-size: 18px; }
.agp-calendar-next-place::before { content: "⌖"; color: #1c7a3f; font-size: 18px; }
.agp .agp-calendar-show-date { min-height: 40px; margin-top: 16px; padding-inline: 16px; border: 0; background: #1c7a3f; transition: transform .18s ease, background .18s ease; }
.agp .agp-calendar-show-date:hover { transform: translateY(-1px); background: #14472a; }
.agp-calendar-empty-icon { display: grid; width: 42px; height: 42px; margin: 16px 0 12px; place-items: center; border-radius: 14px; background: #e1f0e4; color: #1c7a3f; font-size: 24px; }
.agp-list-heading { align-items: center; margin: 38px 0 14px; }
.myschool-page .agp .agp-list-heading h3, .myschool-page .agp .agp-past h2 { color: #183f29; font-size: 23px; letter-spacing: -.025em; }
.agp-count { padding: 6px 12px; border: 1px solid #dceade; border-radius: 999px; background: #f0f8f1; color: #28633b; font-size: 12px; }
.myschool-page .agp .agp-cards { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; border: 0; }
.agp .agp-card { position: relative; align-items: center; gap: 15px; min-height: 128px; padding: 18px; overflow: hidden; border: 1px solid #e1eae3; border-radius: 19px; background: linear-gradient(145deg, #fff 0%, #fbfdfb 100%); box-shadow: 0 7px 20px rgba(20,71,42,.055); transition: transform .2s ease, border-color .2s ease, box-shadow .2s ease; }
.agp .agp-card:hover { transform: translateY(-4px); border-color: #aacfb3; box-shadow: 0 15px 30px rgba(20,71,42,.12); }
.agp .agp-date { width: 74px; height: 82px; border: 0; border-radius: 16px; background: linear-gradient(150deg, #1c7a3f, #103c26); color: #fff; box-shadow: 0 7px 16px rgba(20,71,42,.2); }
.agp .agp-date strong { color: #ffdd57; font-size: 29px; }
.agp .agp-date span { color: rgba(255,255,255,.86); font-size: 11px; }
.myschool-page .agp .agp-body h3 { margin-bottom: 8px; color: #203c2b; font-size: 17px; line-height: 1.4; }
.agp .agp-body p { display: flex; align-items: flex-start; gap: 7px; margin: 4px 0; color: #6a786e; font-size: 13px; line-height: 1.5; }
.agp .agp-body p .bi { flex: none; color: #388456; }
.agp .agp-body .agp-note { display: -webkit-box; overflow: hidden; -webkit-box-orient: vertical; -webkit-line-clamp: 2; margin-top: 8px; color: #78847b; font-size: 13px; }
.agp .agp-empty-state { padding: 30px 20px; border: 1px dashed #c8ddce; border-radius: 18px; background: #f7fbf7; color: #45614d; }
@media (max-width: 767px) { .agp-calendar-content { gap: 18px; } .myschool-page .agp .agp-cards { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 480px) { .myschool-page section.agp { padding: 24px 16px 40px !important; } .agp-page-heading { min-height: 190px; margin-bottom: 20px; padding: 25px 21px; border-radius: 21px; } .agp-page-heading::after { right: -145px; } .myschool-page .agp .agp-page-heading h1 { font-size: 32px; } .agp-page-heading p { max-width: 290px; font-size: 14px; } .myschool-page .agp .agp-calendar { padding: 16px; border-radius: 17px; } .agp-calendar-topline { align-items: flex-start; } .myschool-page .agp .agp-calendar-topline h3 { font-size: 20px; } .agp-calendar-controls { gap: 5px; } .agp-calendar-controls button { min-width: 36px; height: 38px; padding-inline: 10px; font-size: 12px; } .agp .calendar-day { height: 40px; border-radius: 10px; font-size: 13px; } .agp-calendar-legend { font-size: 11px; } .agp .agp-calendar-detail { padding: 18px; } .agp .agp-card { align-items: flex-start; gap: 12px; padding: 14px; } .agp .agp-date { width: 60px; height: 68px; } .myschool-page .agp .agp-body h3 { font-size: 16px; } }
`;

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

function KartuAgenda({ a }) {
  const bagian = (opsi) => new Intl.DateTimeFormat("id-ID", { timeZone: ZONA_WAKTU, ...opsi }).format(new Date(a.waktu_mulai));
  return (
    <li className="agp-card">
      <time className="agp-date" dateTime={a.waktu_mulai}>
        <strong>{bagian({ day: "numeric" })}</strong>
        <span>{bagian({ month: "short" })} {bagian({ year: "numeric" })}</span>
      </time>
      <div className="agp-body">
        <h3>{a.nama}</h3>
        <p><i className="bi bi-clock" aria-hidden="true" /> {bagian({ hour: "2-digit", minute: "2-digit" })} WIB</p>
        {a.tempat && <p><i className="bi bi-geo-alt" aria-hidden="true" /> {a.tempat}</p>}
        {a.keterangan && <p className="agp-note">{a.keterangan}</p>}
      </div>
    </li>
  );
}

function KalenderAgenda() {
  const agenda = useFetch("/agenda/");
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
    <section className="agp-page-section">
      <p className="agp-lead">Pilih tanggal untuk melihat rincian agenda. Seluruh waktu dalam WIB.</p>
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
        const sekarang = Date.now();
        const mendatang = items
          .filter((item) => new Date(item.waktu_mulai).getTime() >= sekarang)
          .sort((x, y) => new Date(x.waktu_mulai) - new Date(y.waktu_mulai));
        const agendaTerdekat = mendatang[0];

        return (
          <>
            <div className="agp-calendar">
              <div className="agp-calendar-topline">
                <div>
                  <h3>{labelBulan(bulan)}</h3>
                </div>
                <div className="agp-calendar-controls">
                  <button className="agp-calendar-today" type="button" onClick={pilihHariIni}>Hari ini</button>
                  <button className="agp-calendar-arrow" type="button" aria-label="Bulan sebelumnya" disabled={bulanSaatIniDipilih} onClick={() => geserBulan(-1)}>‹</button>
                  <button className="agp-calendar-arrow" type="button" aria-label="Bulan berikutnya" onClick={() => geserBulan(1)}>›</button>
                </div>
              </div>
              <div className="agp-calendar-content">
                <div>
                  <div className="agp-calendar-grid" role="group" aria-label={`Kalender agenda ${labelBulan(bulan)}`}>
                    {HARI.map((hari) => <span className="agp-calendar-weekday" key={hari}>{hari}</span>)}
                    {sel.map((cell, index) => cell
                      ? <button
                          type="button"
                          key={cell.key}
                          className={`calendar-day${cell.count ? " has-events" : ""}${cell.key === tanggalHariIni ? " is-today" : ""}${tanggalTerpilih === cell.key ? " selected" : ""}`}
                          aria-label={`${cell.day} ${labelBulan(bulan)}${cell.count ? `, ${cell.count} agenda` : ""}`}
                          aria-pressed={tanggalTerpilih === cell.key}
                          onClick={() => setTanggalTerpilih(cell.key)}
                        >{cell.day}</button>
                      : <span className="agp-calendar-empty" aria-hidden="true" key={`kosong-${bulan.year}-${bulan.month}-${index}`} />)}
                  </div>
                  <div className="agp-calendar-legend">
                    <span><i aria-hidden="true" /> Ada agenda</span>
                    <span>{agendaBulanIni} agenda bulan ini</span>
                  </div>
                </div>

                <aside className="agp-calendar-detail" aria-live="polite">
                  {tanggalTerpilih ? (
                    <>
                      <span className="agp-calendar-detail-label">Agenda pada tanggal</span>
                      <h4>{labelTanggal(tanggalTerpilih)}</h4>
                      {agendaTerpilih.length
                        ? <ul className="agp-calendar-event-list">{agendaTerpilih.map((item) => (
                            <li key={item.id}>
                              <strong>{item.nama}</strong>
                              <span className="agp-jam">{new Intl.DateTimeFormat("id-ID", { timeZone: ZONA_WAKTU, hour: "2-digit", minute: "2-digit" }).format(new Date(item.waktu_mulai))} WIB</span>
                              {item.tempat && <span>{item.tempat}</span>}
                              {item.keterangan && <p>{item.keterangan}</p>}
                            </li>
                          ))}</ul>
                        : <p className="agp-calendar-no-event">Belum ada kegiatan di tanggal ini. Silakan pilih tanggal lain yang ditandai.</p>}
                    </>
                  ) : agendaTerdekat ? (
                    <>
                      <span className="agp-calendar-detail-label">Agenda terdekat</span>
                      <h4>{agendaTerdekat.nama}</h4>
                      <p className="agp-calendar-next-date">{formatRingkasTanggal(agendaTerdekat.waktu_mulai)}</p>
                      {agendaTerdekat.tempat && <p className="agp-calendar-next-place">{agendaTerdekat.tempat}</p>}
                      <button className="agp-calendar-show-date" type="button" onClick={() => {
                        const parts = bagianTanggalJakarta(new Date(agendaTerdekat.waktu_mulai));
                        setBulan({ year: Number(parts.year), month: Number(parts.month) });
                        setTanggalTerpilih(kunciTanggal(agendaTerdekat.waktu_mulai));
                      }}>Lihat di kalender</button>
                    </>
                  ) : (
                    <>
                      <span className="agp-calendar-detail-label">Agenda terdekat</span>
                      <div className="agp-calendar-empty-icon" aria-hidden="true">—</div>
                      <h4>Belum ada agenda</h4>
                      <p className="agp-calendar-no-event">Jadwal kegiatan berikutnya akan muncul di sini.</p>
                    </>
                  )}
                </aside>
              </div>
            </div>

            <div className="agp-list-heading">
              <div>
                <h3>Agenda mendatang</h3>
              </div>
              <span className="agp-count">{mendatang.length} kegiatan</span>
            </div>
            {mendatang.length
              ? <ul className="agp-cards">{mendatang.map((item) => <KartuAgenda key={item.id} a={item} />)}</ul>
              : <div className="agp-empty-state">
                  <div aria-hidden="true">—</div>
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
  return (
    <Status state={s}>{(list) => list.length
      ? <section className="agp-past"><h2>{judul}</h2><ul className="agp-cards">{list.map((a) => <KartuAgenda key={a.id} a={a} />)}</ul></section>
      : null}</Status>
  );
}

export default function Agenda() {
  useTitle("Agenda", "Agenda kegiatan panti asuhan, mendatang dan yang sudah terlaksana.");
  return (<section className="agp"><style>{GAYA}</style><header className="agp-page-heading"><span className="agp-page-kicker"><i className="bi bi-calendar2-heart" aria-hidden="true" /> Catatan kegiatan panti</span><h1>Agenda Kegiatan</h1><p>Lihat jadwal, pilih tanggal, dan temukan kegiatan yang akan berlangsung bersama anak-anak.</p></header><KalenderAgenda /><Bagian judul="Kegiatan terlaksana" waktu="selesai" /></section>);
}
