import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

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
      // The ASP.NET Core development profile listens on HTTPS 7158 and HTTP
      // 5075. Keep the browser-facing app on 5173 and proxy API calls to the
      // documented HTTPS listener. `secure: false` is scoped to this local
      // development proxy only because the bundled developer certificate is
      // not trusted by Node; production traffic remains HTTPS-validated.
      "/api": {
        target: "https://localhost:7158",
        changeOrigin: true,
        secure: false,
      },
      "/og": {
        target: "https://localhost:7158",
        changeOrigin: true,
        secure: false,
      },
      "/robots.txt": {
        target: "https://localhost:7158",
        changeOrigin: true,
        secure: false,
      },
      "/sitemap.xml": {
        target: "https://localhost:7158",
        changeOrigin: true,
        secure: false,
      },
      "/uploads": {
        target: "https://localhost:7158",
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
