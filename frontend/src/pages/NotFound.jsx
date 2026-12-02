import { Link } from "react-router-dom";
import { useTitle } from "../hooks.js";

export default function NotFound() {
  useTitle("Halaman tidak ditemukan", "Halaman yang Anda cari tidak ada.");
  return (<div className="state"><h1>404</h1><p>Halaman tidak ditemukan.</p><Link to="/">Kembali ke beranda</Link></div>);
}
