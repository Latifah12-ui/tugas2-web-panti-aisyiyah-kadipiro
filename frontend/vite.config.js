import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const apiOrigin = new URL(env.VITE_API_URL || "/api", "http://localhost:8000").origin;

  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        "/api": { target: apiOrigin },
        "/admin": { target: apiOrigin },
        "/static": { target: apiOrigin },
        "/media": { target: apiOrigin },
      },
    },
  };
});
