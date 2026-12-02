import { useEffect, useState } from "react";
import { api } from "./api";

export function useFetch(path, deps = []) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  useEffect(() => {
    let alive = true;
    setState({ data: null, error: null, loading: true });
    api(path)
      .then((data) => alive && setState({ data, error: null, loading: false }))
      .catch((error) => alive && setState({ data: null, error, loading: false }));
    return () => { alive = false; };
  }, [path, ...deps]);
  return state;
}

export function useTitle(title, description) {
  useEffect(() => {
    if (title) document.title = `${title} — Panti Asuhan Aisyiyah`;
    const meta = document.querySelector('meta[name="description"]');
    if (meta && description) meta.setAttribute("content", description.slice(0, 160));
  }, [title, description]);
}
