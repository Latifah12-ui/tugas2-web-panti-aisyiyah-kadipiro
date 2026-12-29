import { useCallback, useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { api, tokens } from "../api.js";
import { useTitle } from "../hooks.js";
import { fmtWaktu } from "../components/Status.jsx";

const BARU = { judul: "", ringkasan: "", isi: "", status: "draf" };
const MAKS_MB = 4;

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

  const keluar = useCallback(() => { tokens.clear(); nav("/"); }, [nav]);
  const muat = useCallback(async () => {
    setLoading(true);
    try {
      const [dataBerita, dataPesan] = await Promise.all([
        api("/kelola/berita/", { auth: true }),
        api("/kelola/pesan/", { auth: true }),
      ]);
      setBerita(dataBerita);
      setPesan(dataPesan);
      setErr("");
    } catch (e) {
      if (e.status === 401 || e.status === 403) keluar();
      else setErr("Data dashboard belum dapat dimuat. Coba muat ulang halaman.");
    } finally { setLoading(false); }
  }, [keluar]);
  useEffect(() => { if (tokens.access) muat(); }, [muat]);

  if (!tokens.access) return <Navigate to="/masuk" replace />;
  if (loading) return <div className="manage-loading"><span className="manage-loading-spinner" /><p>Memuat dashboard pengurus…</p></div>;

  const simpan = async (e) => {
    e.preventDefault();
    setErr("");
    if (file && file.size > MAKS_MB * 1024 * 1024) return setErr(`Ukuran gambar melebihi batas ${MAKS_MB} MB.`);
    const fd = new FormData();
    Object.entries(form).forEach(([key, value]) => fd.append(key, value));
    if (file) fd.append("gambar_sampul", file);
    try {
      await api(editId ? `/kelola/berita/${editId}/` : "/kelola/berita/", { method: editId ? "PATCH" : "POST", body: fd, auth: true });
      setForm(BARU); setEditId(null); setFile(null); e.target.reset(); await muat();
    } catch (e2) {
      if (e2.status === 401 || e2.status === 403) keluar();
      else setErr(e2.data ? JSON.stringify(e2.data) : "Berita belum berhasil disimpan.");
    }
  };
  const hapus = async (id) => {
    if (!window.confirm("Hapus berita ini?")) return;
    try { await api(`/kelola/berita/${id}/`, { method: "DELETE", auth: true }); await muat(); }
    catch (e) { if (e.status === 401 || e.status === 403) keluar(); else setErr("Berita belum berhasil dihapus."); }
  };
  const hapusPesan = async (id) => {
    if (!window.confirm("Hapus pesan ini? Tindakan ini tidak dapat dibatalkan.")) return;
    try { await api(`/kelola/pesan/${id}/`, { method: "DELETE", auth: true }); await muat(); }
    catch (e) { if (e.status === 401 || e.status === 403) keluar(); else setErr("Pesan belum berhasil dihapus."); }
  };
  const ubah = (item) => {
    setEditId(item.id);
    setForm({ judul: item.judul, ringkasan: item.ringkasan, isi: item.isi, status: item.status });
    setFile(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const baca = async (id) => {
    try { await api(`/kelola/pesan/${id}/baca/`, { method: "POST", auth: true }); await muat(); }
    catch (e) { if (e.status === 401 || e.status === 403) keluar(); else setErr("Pesan belum berhasil diperbarui."); }
  };

  const jumlahTerbit = berita.filter((item) => item.status === "terbit").length;
  const jumlahDraf = berita.length - jumlahTerbit;
  const belumDibaca = pesan.filter((item) => !item.sudah_dibaca).length;

  return (
    <section className="manage-dashboard">
      <header className="manage-dashboard-heading">
        <div className="manage-heading-copy">
          <p className="manage-dashboard-eyebrow">AREA PENGURUS</p>
          <h1>Dashboard pengurus</h1>
          <p className="manage-dashboard-intro">Kelola berita dan pesan yang masuk melalui website.</p>
        </div>
        <button className="manage-logout" type="button" onClick={keluar}><i className="bi bi-box-arrow-right" aria-hidden="true" /> Keluar</button>
      </header>

      <section className="manage-overview" aria-label="Ringkasan pengelolaan">
        <article className="manage-stat"><span className="manage-stat-icon manage-stat-green"><i className="bi bi-newspaper" aria-hidden="true" /></span><div><strong>{berita.length}</strong><span>Total berita</span></div></article>
        <article className="manage-stat"><span className="manage-stat-icon manage-stat-blue"><i className="bi bi-check2-circle" aria-hidden="true" /></span><div><strong>{jumlahTerbit}</strong><span>Berita terbit</span></div></article>
        <article className="manage-stat"><span className="manage-stat-icon manage-stat-amber"><i className="bi bi-envelope" aria-hidden="true" /></span><div><strong>{belumDibaca}</strong><span>Pesan belum dibaca</span></div></article>
      </section>

      {err && <p className="manage-error" role="alert"><i className="bi bi-exclamation-circle" aria-hidden="true" /> {err}</p>}

      <div className="manage-workspace">
        <section className="manage-panel manage-editor-panel">
          <div className="manage-panel-heading">
            <span className="manage-panel-icon"><i className={`bi ${editId ? "bi-pencil-square" : "bi-plus-circle"}`} aria-hidden="true" /></span>
            <div><h2>{editId ? "Ubah berita" : "Tambah berita"}</h2><p>{editId ? "Perbarui informasi berita yang dipilih." : "Isi informasi berikut untuk membuat berita."}</p></div>
          </div>
          <form className="manage-form" onSubmit={simpan}>
            <label>Judul berita<input required value={form.judul} onChange={(e) => setForm({ ...form, judul: e.target.value })} placeholder="Tulis judul berita" /></label>
            <label>Ringkasan<input required value={form.ringkasan} onChange={(e) => setForm({ ...form, ringkasan: e.target.value })} placeholder="Ringkasan singkat berita" /></label>
            <label>Isi berita<textarea required rows={5} value={form.isi} onChange={(e) => setForm({ ...form, isi: e.target.value })} placeholder="Tulis isi berita secara lengkap" /></label>
            <div className="manage-form-row">
              <label>Status<select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="draf">Draf</option><option value="terbit">Terbit</option></select></label>
              <label>Gambar sampul<input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0] || null)} /><small>{file ? `Dipilih: ${file.name}` : `Gambar maksimal ${MAKS_MB} MB`}</small></label>
            </div>
            <div className="manage-form-actions">
              <button className="manage-primary-action" type="submit"><i className={`bi ${editId ? "bi-check2" : "bi-plus-lg"}`} aria-hidden="true" /> {editId ? "Simpan perubahan" : "Tambah berita"}</button>
              {editId && <button className="manage-secondary-action" type="button" onClick={() => { setEditId(null); setForm(BARU); setFile(null); }}>Batal</button>}
            </div>
          </form>
        </section>

        <section className="manage-panel manage-inbox-panel">
          <div className="manage-panel-heading">
            <span className="manage-panel-icon"><i className="bi bi-chat-left-text" aria-hidden="true" /></span>
            <div><h2>Pesan masuk</h2><p>{belumDibaca ? `${belumDibaca} pesan perlu dibaca` : "Semua pesan sudah dibaca"}</p></div>
          </div>
          {pesan.length ? <ul className="manage-message-list">{pesan.map((item) => (
            <li key={item.id} className={`manage-message${item.sudah_dibaca ? " is-read" : " is-unread"}`}>
              <div className="manage-message-top"><strong>{item.subjek}</strong><span className="manage-message-status">{item.sudah_dibaca ? "Dibaca" : "Baru"}</span></div>
              <p className="manage-message-sender">{item.nama} · <a href={`mailto:${item.email}`}>{item.email}</a></p>
              <small>{fmtWaktu(item.waktu_kirim)}</small>
              <p className="manage-message-body">{item.pesan}</p>
              <div className="manage-message-actions">
                {!item.sudah_dibaca && <button className="manage-secondary-action" type="button" onClick={() => baca(item.id)}>Tandai dibaca</button>}
                <button className="manage-delete-action" type="button" onClick={() => hapusPesan(item.id)}>Hapus</button>
              </div>
            </li>))}</ul> : <p className="manage-empty"><i className="bi bi-inbox" aria-hidden="true" /> Belum ada pesan masuk.</p>}
        </section>
      </div>

      <section className="manage-panel manage-news-panel">
        <div className="manage-panel-heading manage-news-heading">
          <span className="manage-panel-icon"><i className="bi bi-list-ul" aria-hidden="true" /></span>
          <div><h2>Daftar berita</h2><p>Berita terbit dan draf yang tersimpan.</p></div>
          <span className="manage-news-count">{berita.length} berita · {jumlahDraf} draf</span>
        </div>
        {berita.length ? <div className="manage-table-wrap"><table className="manage-news-table"><thead><tr><th scope="col">Judul</th><th scope="col">Status</th><th scope="col">Tanggal terbit</th><th scope="col"><span className="manage-visually-hidden">Aksi</span></th></tr></thead><tbody>
          {berita.map((item) => <tr key={item.id}>
            <td className="manage-news-title">{item.judul}</td>
            <td><span className={`manage-status-pill ${item.status === "terbit" ? "is-published" : "is-draft"}`}>{item.status === "terbit" ? "Terbit" : "Draf"}</span></td>
            <td className="manage-news-date">{fmtWaktu(item.tanggal_terbit)}</td>
            <td className="manage-news-actions"><button className="manage-edit-action" type="button" onClick={() => ubah(item)}><i className="bi bi-pencil" aria-hidden="true" /> Ubah</button><button className="manage-delete-action" type="button" onClick={() => hapus(item.id)}><i className="bi bi-trash3" aria-hidden="true" /> Hapus</button></td>
          </tr>)}
        </tbody></table></div> : <p className="manage-empty"><i className="bi bi-newspaper" aria-hidden="true" /> Belum ada berita. Gunakan formulir di atas untuk menambahkan berita.</p>}
      </section>
    </section>
  );
}
