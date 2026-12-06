import { useDeferredValue, useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { ELEM_PT, LEARNED_BY, SKILLS, skillLevelLabel } from "../lib/data";
import { Empty, PersonaLink } from "../components/bits";

const ELEMS = ["sla", "str", "pie", "fir", "ice", "ele", "win", "lig", "dar", "alm", "ail", "rec", "sup", "pas", "spe"];
const ALL = Object.values(SKILLS).sort((a, b) => a.name.localeCompare(b.name));

export default function Skills() {
  const [query, setQuery] = useState("");
  const [elem, setElem] = useState("");
  const deferred = useDeferredValue(query);
  const [open, setOpen] = useState<string | null>(null);

  const list = useMemo(() => {
    const q = deferred.trim().toLowerCase();
    return ALL.filter(
      (s) => (!elem || s.element === elem) && (!q || s.name.toLowerCase().includes(q) || s.effect.toLowerCase().includes(q)),
    );
  }, [deferred, elem]);

  return (
    <div className="page">
      <h1 className="page__title">Habilidades</h1>
      <div className="list-tools list-tools--inline">
        <label className="search">
          <span className="sr-only">Buscar habilidade ou efeito</span>
          <Search size={18} aria-hidden />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Ex.: Mabufula, Charme" autoComplete="off" />
          {query && (
            <button type="button" className="icon-btn" onClick={() => setQuery("")} aria-label="Limpar busca"><X size={16} /></button>
          )}
        </label>
        <div className="chips" role="group" aria-label="Filtrar por tipo">
          <button type="button" className={`chip${!elem ? " chip--on" : ""}`} aria-pressed={!elem} onClick={() => setElem("")}>Todas</button>
          {ELEMS.map((e) => (
            <button key={e} type="button" className={`chip${elem === e ? " chip--on" : ""}`} aria-pressed={elem === e} onClick={() => setElem(elem === e ? "" : e)}>
              {ELEM_PT[e]}
            </button>
          ))}
        </div>
        <p className="list-count">{list.length} habilidades</p>
      </div>

      {list.length === 0 ? (
        <Empty
          title="Nenhuma habilidade encontrada"
          text="Tente outro nome ou tipo."
          action={<button type="button" className="btn btn--ghost" onClick={() => { setQuery(""); setElem(""); }}>Limpar filtros</button>}
        />
      ) : (
        <ul className="skill-table">
          {list.map((s) => {
            const by = LEARNED_BY[s.name] || [];
            const isOpen = open === s.name;
            return (
              <li key={s.name} className="skill-row">
                <button type="button" className="skill-row__head" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : s.name)}>
                  <span className="skill-row__name">{s.name}</span>
                  <span className="skill-row__elem">{ELEM_PT[s.element] ?? s.element}</span>
                  <span className="skill-row__effect">{s.effect || "—"}</span>
                  <span className="skill-row__cost">{s.cost || "—"}</span>
                </button>
                {isOpen && (
                  <div className="skill-row__body">
                    <p className="muted">Alvo: {s.target}. Aprendem ({by.length}):</p>
                    <ul className="learners">
                      {by.map(({ persona, level }) => (
                        <li key={persona.name}>
                          <PersonaLink persona={persona} />
                          <span className="learners__lvl">{skillLevelLabel(level)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
