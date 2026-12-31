import { resolve } from "node:path";
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [reactRouter()],
  resolve: {
    alias: {
      "~": resolve(__dirname, "app"),
    },
  },
  css: {
    modules: {
      localsConvention: "camelCaseOnly",
    },
  },
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: process.env.API_INTERNAL_URL || "http://localhost:8000",
        changeOrigin: true,
      },
    },
  },
});
