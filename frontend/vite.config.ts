import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// In development the Vite server forwards API calls to the Express backend,
// so the browser talks to one origin (no CORS). In production Express serves the built files.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "");
  const backend = env.VITE_BACKEND_URL || "http://localhost:3000";

  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        "/api": backend,
        "/health": backend,
      },
    },
    build: {
      outDir: "dist",
      emptyOutDir: true,
    },
  };
});
