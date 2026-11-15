import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

// En desarrollo, /api se reenvía a los servicios. Por defecto, a la API simulada (npm run mock).
// Contra AWS:  AUTH_TARGET=http://IP_AUTHCORE:8080 DOMAIN_TARGET=http://IP_DOMAIN:8082 npm run dev
const auth = process.env.AUTH_TARGET ?? "http://localhost:8090";
const domain = process.env.DOMAIN_TARGET ?? "http://localhost:8090";

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  server: {
    port: 5173,
    proxy: {
      "/api/auth": { target: auth, changeOrigin: true },
      "/api": { target: domain, changeOrigin: true },
    },
  },
});
