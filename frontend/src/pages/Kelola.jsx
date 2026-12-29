import { useCallback, useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { api, tokens } from "../api.js";
import { useTitle } from "../hooks.js";
import { fmtWaktu } from "../components/Status.jsx";

const BARU = { judul: "", ringkasan: "", isi: "", status: "draf" };
const MAKS_MB = 4; // Django di Vercel membatasi request 4,5 MB

export default function Kelola() {
  useTitle("Kelola", "Dashboard pengurus.");
  const nav = useNavigate();
  const [berita, setBerita] = useState([]);
  const [pesan, setPesan] = useState([]);
  const [form, setForm] = useState(BARU);
  const [editId, setEditId] = useState(null);
  const [file, setFile] = useState(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

  const keluar = useCallback(() => { tokens.clear(); nav("/masuk"); }, [nav]);
  const muat = useCallback(async () => {
    setLoading(true);
    try {
      setBerita(await api("/kelola/berita/", { auth: true }));
      setPesan(await api("/kelola/pesan/", { auth: true }));
    } catch (e) { if (e.status === 401 || e.status === 403) keluar(); else setErr("Gagal memuat data."); }
    finally { setLoading(false); }
  }, [keluar]);
  useEffect(() => { if (tokens.access) muat(); }, [muat]);

  if (!tokens.access) return <Navigate to="/masuk" replace />;
  if (loading) return <p className="state">Memuat dashboard…</p>;

  const simpan = async (e) => {
    e.preventDefault(); setErr("");
    if (file && file.size > MAKS_MB * 1024 * 1024) return setErr(`Gambar maksimal ${MAKS_MB} MB.`);
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (file) fd.append("gambar_sampul", file);
    try {
      await api(editId ? `/kelola/berita/${editId}/` : "/kelola/berita/", { method: editId ? "PATCH" : "POST", body: fd, auth: true });
      setForm(BARU); setEditId(null); setFile(null); e.target.reset(); await muat();
    } catch (x) {
      if (x.status === 401 || x.status === 403) keluar();
      else setErr(x.data ? JSON.stringify(x.data) : "Gagal menyimpan.");
    }
  };
  const hapus = async (id) => {
    if (!confirm("Hapus berita ini?")) return;
    try { await api(`/kelola/berita/${id}/`, { method: "DELETE", auth: true }); await muat(); }
    catch (e) { if (e.status === 401 || e.status === 403) keluar(); else setErr("Gagal menghapus."); }
  };
  const hapusPesan = async (id) => {
    if (!confirm("Hapus pesan ini? Tindakan ini tidak dapat dibatalkan.")) return;
    try { await api(`/kelola/pesan/${id}/`, { method: "DELETE", auth: true }); await muat(); }
    catch (e) { if (e.status === 401 || e.status === 403) keluar(); else setErr("Gagal menghapus pesan."); }
  };
  const ubah = (b) => { setEditId(b.id); setForm({ judul: b.judul, ringkasan: b.ringkasan, isi: b.isi, status: b.status }); window.scrollTo(0, 0); };
  const baca = async (id) => {
    try { await api(`/kelola/pesan/${id}/baca/`, { method: "POST", auth: true }); await muat(); }
    catch (e) { if (e.status === 401 || e.status === 403) keluar(); else setErr("Gagal menandai pesan dibaca."); }
  };

  return (<section className="manage-dashboard">
    <header className="manage-dashboard-heading">
      <div>
        <p className="manage-dashboard-eyebrow">AREA PENGURUS</p>
        <h1>Dashboard pengurus</h1>
        <p className="manage-dashboard-intro">Kelola berita dan tanggapi pesan yang masuk melalui website.</p>
      </div>
      <button className="manage-logout" onClick={keluar}><i className="bi bi-box-arrow-right" aria-hidden="true" /> Keluar</button>
    </header>
    {err && <p className="err">{err}</p>}
    <section className="manage-panel">
    <h2>{editId ? "Ubah berita" : "Tambah berita"}</h2>
    <form className="form" onSubmit={simpan}>
      <label>Judul<input required value={form.judul} onChange={(e) => setForm({ ...form, judul: e.target.value })} /></label>
      <label>Ringkasan<input required value={form.ringkasan} onChange={(e) => setForm({ ...form, ringkasan: e.target.value })} /></label>
      <label>Isi<textarea required rows={6} value={form.isi} onChange={(e) => setForm({ ...form, isi: e.target.value })} /></label>
      <label>Status<select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
        <option value="draf">Draf</option><option value="terbit">Terbit</option></select></label>
      <label>Gambar sampul<input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0] || null)} /></label>
      <div><button>{editId ? "Simpan perubahan" : "Tambah"}</button>
        {editId && <button type="button" onClick={() => { setEditId(null); setForm(BARU); }}>Batal</button>}</div>
    </form>
    </section>
    <section className="manage-panel">
    <h2>Berita</h2>
    <div className="scroll"><table><thead><tr><th>Judul</th><th>Status</th><th>Terbit</th><th></th></tr></thead><tbody>
      {berita.map((b) => (<tr key={b.id}><td>{b.judul}</td><td>{b.status}</td><td>{fmtWaktu(b.tanggal_terbit)}</td>
        <td><button onClick={() => ubah(b)}>Ubah</button> <button onClick={() => hapus(b.id)}>Hapus</button></td></tr>))}
    </tbody></table></div>
    </section>
    <section className="manage-panel">
    <h2>Pesan masuk</h2>
    <ul className="plain">{pesan.map((p) => (
      <li key={p.id} className={p.sudah_dibaca ? "agenda" : "agenda unread"}>
        <strong>{!p.sudah_dibaca && "● "}{p.subjek}</strong> — {p.nama} ({p.email})<br />
        <small>{fmtWaktu(p.waktu_kirim)}</small><p className="pre">{p.pesan}</p>
        {!p.sudah_dibaca && <button onClick={() => baca(p.id)}>Tandai sudah dibaca</button>}
        <button onClick={() => hapusPesan(p.id)}>Hapus pesan</button>
      </li>))}</ul>
    </section>
  </section>);
}
