import NotFound from "../pages/NotFound.jsx";

// Membungkus state loading / error / 404 untuk setiap pengambilan data.
export default function Status({ state, children, notFound }) {
  if (state.loading) return <p className="state">Memuat…</p>;
  if (state.error?.status === 404) return notFound ?? <NotFound />;
  if (state.error) return <p className="state error">Data belum dapat dimuat. API sedang tidak bisa diakses, coba lagi nanti.</p>;
  return children(state.data);
}

export const fmtTanggal = (iso) =>
  new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
export const fmtWaktu = (iso) =>
  new Date(iso).toLocaleString("id-ID", { dateStyle: "long", timeStyle: "short" });
