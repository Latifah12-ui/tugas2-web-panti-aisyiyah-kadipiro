import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import Beranda from "./pages/Beranda.jsx";
import Profil from "./pages/Profil.jsx";
import { Layanan, LayananDetail } from "./pages/Layanan.jsx";
import { Berita, BeritaDetail } from "./pages/Berita.jsx";
import Agenda from "./pages/Agenda.jsx";
import Unduhan from "./pages/Unduhan.jsx";
import Donasi from "./pages/Donasi.jsx";
import Kontak from "./pages/Kontak.jsx";
import Masuk from "./pages/Masuk.jsx";
import Kelola from "./pages/Kelola.jsx";
import NotFound from "./pages/NotFound.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Beranda />} />
        <Route path="profil" element={<Profil />} />
        <Route path="layanan" element={<Layanan />} />
        <Route path="layanan/:slug" element={<LayananDetail />} />
        <Route path="berita" element={<Berita />} />
        <Route path="berita/:slug" element={<BeritaDetail />} />
        <Route path="agenda" element={<Agenda />} />
        <Route path="unduhan" element={<Unduhan />} />
        <Route path="donasi" element={<Donasi />} />
        <Route path="kontak" element={<Kontak />} />
        <Route path="masuk" element={<Masuk />} />
        <Route path="kelola" element={<Kelola />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
