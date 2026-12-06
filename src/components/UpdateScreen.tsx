import { useEffect, useRef, useState } from "react";
import { APP_VERSION, useUpdate } from "../lib/pwa";
import { Signature, TarotCard } from "./bits";

const LATER_KEY = "velvet:atualizar-depois";

/** Página de atualização (regra EFCsys): aparece quando há versão nova do PWA esperando. */
export function UpdateScreen() {
  const { waiting, nextVersion, apply } = useUpdate();
  const [busy, setBusy] = useState(false);
  const [later, setLater] = useState(() => {
    try {
      return sessionStorage.getItem(LATER_KEY) === "1";
    } catch {
      return false;
    }
  });
  const primary = useRef<HTMLButtonElement>(null);
  const open = waiting && !later;

  useEffect(() => {
    if (open) primary.current?.focus();
  }, [open]);

  if (!open) return null;

  const dismiss = () => {
    try {
      sessionStorage.setItem(LATER_KEY, "1");
    } catch {
      /* ignora */
    }
    setLater(true);
  };

  return (
    <div className="update" role="dialog" aria-modal="true" aria-labelledby="update-title"
      onKeyDown={(e) => e.key === "Escape" && !busy && dismiss()}>
      <div className="update__panel">
        <TarotCard numeral={`v${nextVersion ?? "nova"}`} title="Nova versão" small>
          <span className="tarot__glyph">↻</span>
        </TarotCard>
        <div className="update__body">
          <h2 id="update-title" className="update__title">Nova versão do compêndio</h2>
          <p className="update__versions">
            v{APP_VERSION} <span aria-hidden>→</span><span className="sr-only">para</span> {nextVersion ? `v${nextVersion}` : "versão nova"}
          </p>
          <p className="muted">Atualizar leva só um instante e não apaga seus Personas registrados.</p>
          <div className="update__actions">
            <button ref={primary} type="button" className="btn btn--primary" disabled={busy}
              onClick={async () => { setBusy(true); await apply(); setBusy(false); }}>
              {busy ? "Atualizando…" : "Atualizar agora"}
            </button>
            <button type="button" className="btn btn--ghost" disabled={busy} onClick={dismiss}>Depois</button>
          </div>
          <Signature />
        </div>
      </div>
    </div>
  );
}
