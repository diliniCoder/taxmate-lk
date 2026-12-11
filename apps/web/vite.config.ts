/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5174 },
  // Unit tests only; the Playwright files in e2e/ run with `npm run test:e2e`.
  test: { include: ["test/**/*.test.ts"] },
});
