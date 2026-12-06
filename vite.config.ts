import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import pkg from "./package.json";

/** Gera /version.json (fora do cache) para a página de atualização mostrar a versão nova. */
function versionFile(): Plugin {
  return {
    name: "velvet-version-file",
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "version.json",
        source: JSON.stringify({ version: pkg.version }),
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const base = env.VITE_BASE || "/";

  return {
    base,
    define: { __APP_VERSION__: JSON.stringify(pkg.version) },
    plugins: [
      react(),
      versionFile(),
      VitePWA({
        registerType: "prompt",
        injectRegister: false,
        includeAssets: ["favicon-64.png", "apple-touch-icon.png", "offline.html", "splash.webp", "logo-96.png"],
        manifest: {
          id: base,
          name: "Velvet Compendium — Persona 3 Reload",
          short_name: "Velvet P3R",
          description: "Compêndio de Personas do Persona 3 Reload: fraquezas, habilidades e fusões. Funciona offline.",
          lang: "pt-BR",
          start_url: base,
          scope: base,
          display: "standalone",
          orientation: "portrait",
          background_color: "#03060f",
          theme_color: "#081430",
          categories: ["games", "reference"],
          icons: [
            { src: "icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
            { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
            { src: "icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
          ],
        },
        workbox: {
          globPatterns: ["**/*.{js,css,html,svg,png,webp,woff2}"],
          globIgnores: ["version.json"],
          navigateFallback: `${base}index.html`,
          cleanupOutdatedCaches: true,
        },
      }),
    ],
    test: { environment: "node" },
  };
});
