import { defineConfig } from "vite";

export default defineConfig({
  base: "/ict-market-intelligence/",
  server: {
    host: "0.0.0.0",
    proxy: {
      "/api": "http://localhost:3001",
      "/health": "http://localhost:3001"
    }
  }
});
