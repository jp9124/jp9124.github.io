import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

const now = new Date();
const buildDate = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
}).format(now);

export default defineConfig({
  plugins: [react()],
  define: {
    __BUILD_DATE__: JSON.stringify(buildDate),
    __BUILD_YEAR__: JSON.stringify(now.getFullYear()),
  },
  server: { port: 3000, open: true },
  // Uploaded as the GitHub Pages artifact by `.github/workflows/deploy.yml`.
  build: { outDir: "build" },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/setupTests.js",
  },
});
