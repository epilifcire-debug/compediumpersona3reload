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

if (import.meta.env.VITE_PREVIEW !== "1") startPwa();
// Preview da página de atualização: abra com ?atualizacao=1
if (new URLSearchParams(location.search).has("atualizacao") || location.hash.includes("atualizacao")) setTimeout(mockUpdate, 400);
