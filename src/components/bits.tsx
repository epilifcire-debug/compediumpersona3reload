import { Link } from "react-router-dom";
import {
  Crosshair, Flame, Hammer, Moon, Snowflake, Sparkles, Sun, Swords, Wind, Zap, type LucideIcon,
} from "lucide-react";
import {
  ARCANA_PT, ELEM_PT, RESIST_ELEMS, RESIST_PT, STAT_PT, arcanaNumeral, type Persona,
} from "../lib/data";
import { APP_VERSION } from "../lib/pwa";

export const ELEM_ICON: Record<string, LucideIcon> = {
  sla: Swords, str: Hammer, pie: Crosshair, fir: Flame, ice: Snowflake, ele: Zap,
  win: Wind, lig: Sun, dar: Moon, alm: Sparkles,
};

const ELEM_SHORT: Record<string, string> = { pie: "Perfur.", alm: "Onipot.", ele: "Elétr." };

/** Assinatura EFCsys + versão (regra: visível dentro do app, logo abaixo do "by: efcsys"). */
export function Signature({ className = "" }: { className?: string }) {
  return (
    <div className={`signature ${className}`}>
      <a href="https://www.efcsys.com" target="_blank" rel="noopener">
        by: <strong>efcsys</strong>
      </a>
      <span className="version">v{APP_VERSION}</span>
    </div>
  );
}

/** Elemento memorável do app: a carta de tarô do arcano. */
export function TarotCard({
  numeral, title, subtitle, inverted = false, small = false, children,
}: {
  numeral: string;
  title: string;
  subtitle?: string;
  inverted?: boolean;
  small?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className={`tarot${inverted ? " tarot--inverted" : ""}${small ? " tarot--small" : ""}`} aria-hidden={inverted || undefined}>
      <div className="tarot__inner">
        <span className="tarot__numeral">{numeral}</span>
        <div className="tarot__body">{children}</div>
        <span className="tarot__title">{title}</span>
        {subtitle && <span className="tarot__subtitle">{subtitle}</span>}
      </div>
    </div>
  );
}

export function PersonaTarot({ persona }: { persona: Persona }) {
  return (
    <TarotCard
      numeral={arcanaNumeral(persona.arcana) || "Æ"}
      title={persona.arcana}
      subtitle={ARCANA_PT[persona.arcana]}
    >
      <span className="tarot__level">
        <small>Nv</small>
        {persona.level}
      </span>
    </TarotCard>
  );
}

export function ResistGrid({ persona }: { persona: Persona }) {
  return (
    <ul className="resists" aria-label="Afinidades">
      {RESIST_ELEMS.map((el, i) => {
        const code = persona.resists[i] ?? "-";
        const Icon = ELEM_ICON[el];
        return (
          <li key={el} className={`resist resist--${code === "-" ? "x" : code}`}>
            <Icon size={18} strokeWidth={1.75} aria-hidden />
            <span className="resist__elem">
              <span className="resist__full">{ELEM_PT[el]}</span>
              <span className="resist__abbr" aria-hidden>{ELEM_SHORT[el] ?? ELEM_PT[el]}</span>
            </span>
            <span className="resist__val">{RESIST_PT[code].short}</span>
          </li>
        );
      })}
    </ul>
  );
}

export function StatBars({ persona }: { persona: Persona }) {
  return (
    <dl className="stats">
      {persona.stats.map((v, i) => (
        <div key={STAT_PT[i]} className="stat">
          <dt>{STAT_PT[i]}</dt>
          <dd>
            <span className="stat__bar">
              <span style={{ transform: `scaleX(${Math.min(v / 99, 1)})` }} />
            </span>
            <span className="stat__num">{v}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function PersonaLink({ persona, showArcana = true }: { persona: Persona; showArcana?: boolean }) {
  return (
    <Link to={`/persona/${persona.slug}`} className="plink">
      <span className="plink__name">{persona.name}</span>
      <span className="plink__meta">
        {showArcana ? `${persona.arcana}, ` : ""}nv {persona.level}
      </span>
    </Link>
  );
}

export function Empty({ title, text, action }: { title: string; text: string; action?: React.ReactNode }) {
  return (
    <div className="empty">
      <p className="empty__title">{title}</p>
      <p className="empty__text">{text}</p>
      {action}
    </div>
  );
}
