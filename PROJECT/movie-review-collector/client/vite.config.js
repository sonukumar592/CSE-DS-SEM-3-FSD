import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      // React calls /api/... and Vite forwards it to the Express server.
      "/api": "http://localhost:5000",
      "/uploads": "http://localhost:5000",
    },
  },
});
