import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, tokens } from "../api.js";
import { useTitle } from "../hooks.js";

export default function Masuk() {
  useTitle("Masuk", "Login pengurus.");
  const nav = useNavigate();
  const [f, setF] = useState({ username: "", password: "" });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setErr(""); setLoading(true);
    try { const d = await api("/auth/token/", { method: "POST", body: f }); tokens.set(d.access, d.refresh); nav("/kelola"); }
    catch (x) { setErr(x.status === 401 ? "Username atau password salah." : "Tidak dapat terhubung ke API."); }
    finally { setLoading(false); }
  };
  return (<form className="form" onSubmit={submit}><h1>Masuk pengurus</h1>
    <label>Username<input value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} disabled={loading} /></label>
    <label>Password<input type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} disabled={loading} /></label>
    <button disabled={loading}>{loading ? "Memeriksa…" : "Masuk"}</button>{err && <p className="err">{err}</p>}</form>);
}
