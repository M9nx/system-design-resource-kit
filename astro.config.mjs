import react from "@astrojs/react";
import { defineConfig } from "astro/config";
import { classicSite } from "./scripts/classic-site.mjs";

// React is wired for later islands. Current lessons stay classic scripts.
export default defineConfig({
  site: "https://system-design.site",
  trailingSlash: "never",
  integrations: [react(), classicSite()],
  build: { format: "file" },
  server({ command }) {
    return command === "preview"
      ? { host: "127.0.0.1", port: 8772 }
      : { host: "127.0.0.1", port: 8771 };
  },
  vite: {
    build: { assetsInlineLimit: 0 }
  }
});
