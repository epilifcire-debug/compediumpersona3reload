import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeftRight } from "lucide-react";
import { ARCANA, ARCANA_PT, BY_SLUG, PERSONAS, type Persona } from "../lib/data";
import { arcanaResult, fuse } from "../lib/fusion";
import { useRegistered } from "../lib/registered";
import { Empty, PersonaTarot } from "../components/bits";

const FUSABLE = PERSONAS.filter((p) => !p.party);

function PersonaSelect({
  id, label, value, onChange, onlyMine,
}: { id: string; label: string; value: string; onChange: (slug: string) => void; onlyMine: Set<string> | null }) {
  const groups = useMemo(
    () =>
      ARCANA.map((a) => ({
        a,
        items: FUSABLE.filter((p) => p.arcana === a && (!onlyMine || onlyMine.has(p.name) || p.slug === value)),
      })).filter((g) => g.items.length),
    [onlyMine, value],
  );
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Escolher Persona</option>
        {groups.map((g) => (
          <optgroup key={g.a} label={`${g.a} · ${ARCANA_PT[g.a]}`}>
            {g.items.map((p) => (
              <option key={p.slug} value={p.slug}>{p.name} (nv {p.level})</option>
            ))}
          </optgroup>
        ))}
      </select>
    </div>
  );
}

export default function Fusion() {
  const [params, setParams] = useSearchParams();
  const { registered } = useRegistered();
  const onlyMine = params.get("registrados") === "1";
  const a = BY_SLUG.get(params.get("a") || "");
  const b = BY_SLUG.get(params.get("b") || "");

  const set = (key: string, val: string) => {
    const next = new URLSearchParams(params);
    if (val) next.set(key, val);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const result: Persona | null = a && b ? fuse(a, b) : null;
  const arcana = a && b ? (a.arcana === b.arcana ? a.arcana : arcanaResult(a.arcana, b.arcana)) : null;

  return (
    <div className="page page--narrow">
      <h1 className="page__title">Fundir dois Personas</h1>
      <p className="muted">Veja o resultado antes de gastar no Velvet Room. Fusão normal de 2 Personas.</p>

      <form className="fusion" onSubmit={(e) => e.preventDefault()}>
        <PersonaSelect id="fa" label="Primeiro Persona" value={a?.slug || ""} onChange={(v) => set("a", v)} onlyMine={onlyMine ? registered : null} />
        <button
          type="button"
          className="icon-btn icon-btn--lg"
          aria-label="Trocar a ordem"
          title="Trocar a ordem"
          onClick={() => {
            const next = new URLSearchParams(params);
            if (b) next.set("a", b.slug); else next.delete("a");
            if (a) next.set("b", a.slug); else next.delete("b");
            setParams(next, { replace: true });
          }}
        >
          <ArrowLeftRight size={20} />
        </button>
        <PersonaSelect id="fb" label="Segundo Persona" value={b?.slug || ""} onChange={(v) => set("b", v)} onlyMine={onlyMine ? registered : null} />
        <label className="check">
          <input type="checkbox" checked={onlyMine} onChange={(e) => set("registrados", e.target.checked ? "1" : "")} />
          Mostrar só os meus registrados ({registered.size})
        </label>
      </form>

      <section className="fusion-result" aria-live="polite">
        {!a || !b ? (
          <Empty title="O resultado aparece aqui" text="Escolha os dois Personas acima." />
        ) : a.name === b.name ? (
          <Empty title="Escolha Personas diferentes" text="Não dá para fundir um Persona com ele mesmo." />
        ) : result ? (
          <div className="result">
            <PersonaTarot persona={result} />
            <div>
              <p className="muted">{a.name} + {b.name} resulta em</p>
              <p className="result__name">{result.name}</p>
              <p className="muted">
                {result.arcana} ({ARCANA_PT[result.arcana]}), nível {result.level}
                {result.unlock ? `. Precisa de desbloqueio: ${result.unlock.text}.` : "."}
              </p>
              <Link className="btn btn--primary" to={`/persona/${result.slug}`}>Ver {result.name}</Link>
            </div>
          </div>
        ) : (
          <Empty
            title="Essa dupla não gera Persona"
            text={arcana ? `Não existe Persona de ${arcana} que saia dessa combinação.` : "Essa combinação de arcanos não tem resultado."}
          />
        )}
      </section>
    </div>
  );
}
