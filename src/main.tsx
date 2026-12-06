import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/barlow-condensed/latin-500.css";
import "@fontsource/barlow-condensed/latin-600.css";
import "@fontsource/barlow-condensed/latin-600-italic.css";
import "@fontsource/ibm-plex-sans/latin-400.css";
import "@fontsource/ibm-plex-sans/latin-500.css";
import "@fontsource/ibm-plex-sans/latin-600.css";
import "./styles.css";
import App from "./App";
import { mockUpdate, startPwa } from "./lib/pwa";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Splash: no mínimo ~0,7s na primeira abertura da sessão, depois some (instantâneo com movimento reduzido).
const splash = document.getElementById("splash");
if (splash) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  setTimeout(() => {
    splash.style.opacity = "0";
    setTimeout(() => splash.remove(), reduce ? 0 : 320);
    try { sessionStorage.setItem("velvet:splash", "1"); } catch { /* ignora */ }
  }, reduce ? 0 : Math.max(0, 700 - performance.now()));
}

if (import.meta.env.VITE_PREVIEW !== "1") startPwa();
// Preview da página de atualização: abra com ?atualizacao=1
if (new URLSearchParams(location.search).has("atualizacao") || location.hash.includes("atualizacao")) setTimeout(mockUpdate, 400);
