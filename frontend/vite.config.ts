import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Local ASP.NET development certificate. Production does not use the Vite proxy.
const backend = {
  target: process.env.FORASAK_DEV_API ?? "https://localhost:7158",
  changeOrigin: true,
  secure: false,
};

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    watch: {
      // Playwright writes trace/report files while the dev server is running.
      // Watching those generated files can crash Vite on Windows with EBUSY.
      ignored: ["**/playwright-report/**", "**/test-results/**", "**/dist/**"],
    },
    proxy: {
      "/api": backend,
      "/healthz": backend,
      "/og": backend,
      "/robots.txt": backend,
      "/sitemap.xml": backend,
      "/uploads": backend,
    },
  },
});
