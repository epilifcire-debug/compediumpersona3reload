import { useState } from "react";
import { Link } from "react-router-dom";
import { Signature, TarotCard } from "./bits";

type Kind = "404" | "persona" | "erro";

const COPY: Record<Kind, { numeral: string; card: string; title: string; text: string }> = {
  "404": {
    numeral: "404",
    card: "Arcano invertido",
    title: "Esta página não existe",
    text: "O endereço pode ter mudado. Volte ao compêndio e procure pelo nome.",
  },
  persona: {
    numeral: "?",
    card: "Arcano invertido",
    title: "Persona não encontrado",
    text: "Esse nome não está no compêndio do P3R. Confira a grafia na busca.",
  },
  erro: {
    numeral: "!",
    card: "Torre",
    title: "Algo falhou ao abrir esta tela",
    text: "Tente de novo. Se continuar, atualize o app.",
  },
};

/** Telas de erro com a identidade do app: a carta de tarô virada (arcano invertido). */
export function ErrorScreen({ kind, detail }: { kind: Kind; detail?: string }) {
  const c = COPY[kind];
  const [showDetail, setShowDetail] = useState(false);
  return (
    <div className="error-screen" role={kind === "erro" ? "alert" : undefined}>
      <TarotCard numeral={c.numeral} title={c.card} inverted>
        <span className="tarot__glyph">{kind === "erro" ? "XVI" : "◇"}</span>
      </TarotCard>
      <h1 className="error-screen__title">{c.title}</h1>
      <p className="error-screen__text">{c.text}</p>
      <div className="error-screen__actions">
        {kind === "erro" ? (
          <button type="button" className="btn btn--primary" onClick={() => location.reload()}>Tentar novamente</button>
        ) : (
          <Link className="btn btn--primary" to="/">Voltar ao compêndio</Link>
        )}
      </div>
      {detail && (
        <div className="error-screen__detail">
          <button type="button" className="link-btn" aria-expanded={showDetail} onClick={() => setShowDetail((v) => !v)}>
            Detalhes para o suporte
          </button>
          {showDetail && <code>{detail}</code>}
        </div>
      )}
      <Signature />
    </div>
  );
}
