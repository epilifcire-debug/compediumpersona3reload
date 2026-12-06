import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Check, Plus, Search, X } from "lucide-react";
import {
  ARCANA, ARCANA_PT, BY_SLUG, ELEM_PT, PERSONAS, SKILLS, skillLevelLabel, type Persona,
} from "../lib/data";
import { recipesFor, specialIngredients } from "../lib/fusion";
import { useRegistered } from "../lib/registered";
import { Empty, PersonaLink, PersonaTarot, ResistGrid, StatBars } from "../components/bits";
import { ErrorScreen } from "../components/ErrorScreen";

export default function Compendium() {
  const { slug } = useParams();
  const persona = slug ? BY_SLUG.get(slug) : undefined;

  if (slug && !persona) return <ErrorScreen kind="persona" detail={slug} />;

  return (
    <div className={`split${persona ? " split--detail" : ""}`}>
      <PersonaList selected={persona?.name} />
      <section className="split__detail" aria-live="polite">
        {persona ? (
          <PersonaDetail key={persona.name} persona={persona} />
        ) : (
          <div className="detail-placeholder">
            <Empty
              title="Escolha um Persona"
              text="Toque em um nome da lista para ver fraquezas, habilidades e como fundir."
            />
          </div>
        )}
      </section>
    </div>
  );
}

function PersonaList({ selected }: { selected?: string }) {
  const [query, setQuery] = useState("");
  const [arcana, setArcana] = useState("");
  const [onlyMine, setOnlyMine] = useState(false);
  const deferred = useDeferredValue(query);
  const { registered } = useRegistered();
  const activeRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest" });
  }, []);

  const groups = useMemo(() => {
    const q = deferred.trim().toLowerCase();
    const out: { arcana: string; items: Persona[] }[] = [];
    for (const a of ARCANA) {
      if (arcana && a !== arcana) continue;
      const items = PERSONAS.filter(
        (p) =>
          p.arcana === a &&
          (!onlyMine || registered.has(p.name)) &&
          (!q || p.name.toLowerCase().includes(q) || a.toLowerCase().includes(q) ||
            ARCANA_PT[a].toLowerCase().includes(q)),
      );
      if (items.length) out.push({ arcana: a, items });
    }
    return out;
  }, [deferred, arcana, onlyMine, registered]);

  const total = groups.reduce((s, g) => s + g.items.length, 0);
  const filtered = !!(query || arcana || onlyMine);

  return (
    <aside className="split__list" aria-label="Lista de Personas">
      <div className="list-tools">
        <label className="search">
          <span className="sr-only">Buscar Persona ou arcano</span>
          <Search size={18} aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ex.: Jack Frost, Death"
            autoComplete="off"
          />
          {query && (
            <button type="button" className="icon-btn" onClick={() => setQuery("")} aria-label="Limpar busca">
              <X size={16} />
            </button>
          )}
        </label>
        <div className="list-filters">
          <label className="select">
            <span className="sr-only">Arcano</span>
            <select value={arcana} onChange={(e) => setArcana(e.target.value)}>
              <option value="">Todos os arcanos</option>
              {ARCANA.map((a) => (
                <option key={a} value={a}>{a} · {ARCANA_PT[a]}</option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className={`chip${onlyMine ? " chip--on" : ""}`}
            aria-pressed={onlyMine}
            onClick={() => setOnlyMine((v) => !v)}
          >
            Registrados ({registered.size})
          </button>
        </div>
        <p className="list-count">{total} de {PERSONAS.length} Personas</p>
      </div>

      <div className="list-scroll">
        {total === 0 ? (
          <Empty
            title={onlyMine && !registered.size ? "Nenhum Persona registrado" : "Nada encontrado"}
            text={
              onlyMine && !registered.size
                ? "Abra um Persona e toque em Registrar para montar seu compêndio."
                : "Confira a grafia ou tire os filtros."
            }
            action={
              filtered && (
                <button type="button" className="btn btn--ghost" onClick={() => { setQuery(""); setArcana(""); setOnlyMine(false); }}>
                  Limpar filtros
                </button>
              )
            }
          />
        ) : (
          groups.map((g) => (
            <div key={g.arcana} className="group">
              <h2 className="group__title">
                {g.arcana} <span>{ARCANA_PT[g.arcana]}</span>
              </h2>
              <ul>
                {g.items.map((p) => (
                  <li key={p.name}>
                    <Link
                      ref={p.name === selected ? activeRef : undefined}
                      to={`/persona/${p.slug}`}
                      className={`row${p.name === selected ? " row--active" : ""}`}
                      aria-current={p.name === selected ? "page" : undefined}
                    >
                      <span className="row__lvl">{p.level}</span>
                      <span className="row__name">{p.name}</span>
                      {p.party && <span className="row__tag">party</span>}
                      {p.special && <span className="row__tag">especial</span>}
                      {registered.has(p.name) && <Check size={16} className="row__mine" aria-label="Registrado" />}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </div>
    </aside>
  );
}

function PersonaDetail({ persona }: { persona: Persona }) {
  const navigate = useNavigate();
  const { registered, toggle } = useRegistered();
  const mine = registered.has(persona.name);
  const headRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    document.title = `${persona.name} — Velvet Compendium`;
    if (window.matchMedia("(max-width: 959px)").matches) window.scrollTo(0, 0);
    return () => void (document.title = "Velvet Compendium — Persona 3 Reload");
  }, [persona.name]);

  return (
    <article className="detail">
      <button type="button" className="back" onClick={() => (history.length > 1 ? navigate(-1) : navigate("/"))}>
        <ArrowLeft size={18} aria-hidden /> Voltar à lista
      </button>

      <header className="detail__head">
        <PersonaTarot persona={persona} />
        <div className="detail__id">
          <h1 ref={headRef} className="detail__name">{persona.name}</h1>
          <p className="detail__sub">
            {persona.arcana} ({ARCANA_PT[persona.arcana]}), nível {persona.level}
          </p>
          {persona.party && <p className="note">Persona de colega de equipe. Não entra em fusões.</p>}
          {persona.unlock && (
            <p className="note">
              <strong>{persona.unlock.category}:</strong> {persona.unlock.text}
            </p>
          )}
          {!persona.party && (
            <button
              type="button"
              className={`btn ${mine ? "btn--ghost" : "btn--primary"}`}
              aria-pressed={mine}
              onClick={() => toggle(persona.name)}
            >
              {mine ? <Check size={18} aria-hidden /> : <Plus size={18} aria-hidden />}
              {mine ? "Registrado" : "Registrar"}
            </button>
          )}
        </div>
      </header>

      <section className="block">
        <h2 className="block__title">Afinidades</h2>
        <ResistGrid persona={persona} />
      </section>

      <div className="block-row">
        <section className="block">
          <h2 className="block__title">Atributos</h2>
          <StatBars persona={persona} />
        </section>
        {persona.heart && (
          <section className="block">
            <h2 className="block__title">Item do coração</h2>
            <p className="heart">
              {persona.heart.item}
              <span>no nível {persona.heart.level}</span>
            </p>
          </section>
        )}
      </div>

      <section className="block">
        <h2 className="block__title">Habilidades</h2>
        <ul className="skills">
          {persona.skills.map(({ name, level }) => {
            const s = SKILLS[name];
            return (
              <li key={name} className="skill">
                <span className={`skill__lvl${level === 0 ? " skill__lvl--innate" : ""}`}>{skillLevelLabel(level)}</span>
                <span className="skill__main">
                  <span className="skill__name">{name}</span>
                  {s && <span className="skill__effect">{s.effect || "—"}</span>}
                </span>
                {s && (
                  <span className="skill__meta">
                    <span>{ELEM_PT[s.element] ?? s.element}</span>
                    {s.cost && <span>{s.cost}</span>}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {!persona.party && <Recipes persona={persona} />}
    </article>
  );
}

function Recipes({ persona }: { persona: Persona }) {
  const { registered } = useRegistered();
  const [onlyMine, setOnlyMine] = useState(false);
  const [limit, setLimit] = useState(12);

  if (persona.special && persona.special.length > 2) {
    const ings = specialIngredients(persona);
    return (
      <section className="block">
        <h2 className="block__title">Fusão especial</h2>
        <p className="muted">Precisa fundir estes {ings.length} Personas juntos:</p>
        <ul className="special">
          {ings.map((p) => (
            <li key={p.name} className={registered.has(p.name) ? "is-mine" : ""}>
              <PersonaLink persona={p} />
              {registered.has(p.name) && <Check size={16} aria-label="Registrado" />}
            </li>
          ))}
        </ul>
      </section>
    );
  }

  const all = recipesFor(persona.name);
  const list = onlyMine ? all.filter(([a, b]) => registered.has(a.name) && registered.has(b.name)) : all;

  return (
    <section className="block">
      <div className="block__bar">
        <h2 className="block__title">Como fundir</h2>
        <button
          type="button"
          className={`chip${onlyMine ? " chip--on" : ""}`}
          aria-pressed={onlyMine}
          onClick={() => setOnlyMine((v) => !v)}
        >
          Só com registrados
        </button>
      </div>
      {persona.special?.length === 2 && (
        <p className="muted">Receita especial — só sai com esta dupla.</p>
      )}
      {list.length === 0 ? (
        <Empty
          title={onlyMine ? "Nenhuma receita com os seus registrados" : "Sem receita de 2 Personas"}
          text={
            onlyMine
              ? `Existem ${all.length} receitas no total. Registre mais Personas ou veja todas.`
              : persona.unlock
                ? "Este Persona precisa ser desbloqueado antes (veja acima)."
                : "Este Persona não sai de fusão normal."
          }
          action={onlyMine && all.length > 0 && (
            <button type="button" className="btn btn--ghost" onClick={() => setOnlyMine(false)}>Ver todas</button>
          )}
        />
      ) : (
        <>
          <p className="muted">{list.length} receitas, das mais baratas (menor nível) para as mais caras.</p>
          <ol className="recipes">
            {list.slice(0, limit).map(([a, b]) => (
              <li key={a.name + b.name} className="recipe">
                <PersonaLink persona={a} />
                <span className="recipe__plus" aria-hidden>+</span>
                <PersonaLink persona={b} />
              </li>
            ))}
          </ol>
          {list.length > limit && (
            <button type="button" className="btn btn--ghost" onClick={() => setLimit((n) => n + 24)}>
              Mostrar mais {Math.min(24, list.length - limit)}
            </button>
          )}
        </>
      )}
    </section>
  );
}
