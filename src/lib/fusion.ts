import { ARCANA, BY_NAME, CHART, PERSONAS, type Persona } from "./data";

/**
 * Regras de fusão normal do Persona 3 Reload (mesmas do megaten-fusion-tool):
 * - Arcanos diferentes: arcano do resultado pela tabela; Persona = o de menor nível
 *   desse arcano com nível > média dos ingredientes (se nenhum, o mais alto).
 *   Se cair num dos ingredientes, sobe um.
 * - Mesmo arcano: o de maior nível com nível <= média + 1, sem contar os ingredientes.
 * - Personas de fusão especial não saem de fusão normal; Personas de party não entram.
 * - Receitas especiais de 2 ingredientes (ex.: Shiva, Messiah) substituem o resultado.
 */

const ingredients = PERSONAS.filter((p) => !p.party);

const resultsByArcana: Record<string, Persona[]> = {};
for (const p of ingredients) {
  if (p.special) continue;
  (resultsByArcana[p.arcana] ||= []).push(p);
}
for (const list of Object.values(resultsByArcana)) list.sort((a, b) => a.level - b.level);

const specialPairs = new Map<string, Persona>();
for (const p of PERSONAS) {
  if (p.special?.length === 2) specialPairs.set([...p.special].sort().join("|"), p);
}

export function arcanaResult(a: string, b: string): string | null {
  const i = ARCANA.indexOf(a);
  const j = ARCANA.indexOf(b);
  if (i < 0 || j < 0 || i === j) return null;
  const [hi, lo] = i > j ? [i, j] : [j, i];
  const r = CHART.table[hi]?.[lo];
  return r && r !== "-" ? r : null;
}

export function fuse(a: Persona, b: Persona): Persona | null {
  if (a.name === b.name || a.party || b.party) return null;

  const special = specialPairs.get([a.name, b.name].sort().join("|"));
  if (special) return special;

  if (a.arcana === b.arcana) {
    const pool = (resultsByArcana[a.arcana] || []).filter((p) => p.name !== a.name && p.name !== b.name);
    let found: Persona | null = null;
    for (const p of pool) if (2 * p.level <= a.level + b.level + 2) found = p;
    return found;
  }

  const arcana = arcanaResult(a.arcana, b.arcana);
  if (!arcana) return null;
  const list = resultsByArcana[arcana] || [];
  if (!list.length) return null;
  let idx = list.findIndex((p) => 2 * p.level > a.level + b.level);
  if (idx === -1) idx = list.length - 1;
  if ((list[idx].name === a.name || list[idx].name === b.name) && idx + 1 < list.length) idx++;
  return list[idx];
}

export type Recipe = [Persona, Persona];
let recipeIndex: Map<string, Recipe[]> | null = null;

/** Todas as receitas de 2 Personas, indexadas pelo resultado (calculado uma vez). */
export function recipesFor(name: string): Recipe[] {
  if (!recipeIndex) {
    recipeIndex = new Map();
    for (let i = 0; i < ingredients.length; i++) {
      for (let j = i + 1; j < ingredients.length; j++) {
        const r = fuse(ingredients[i], ingredients[j]);
        if (!r) continue;
        const list = recipeIndex.get(r.name) || [];
        list.push([ingredients[i], ingredients[j]]);
        recipeIndex.set(r.name, list);
      }
    }
    for (const list of recipeIndex.values()) {
      list.sort((x, y) => x[0].level + x[1].level - (y[0].level + y[1].level));
    }
  }
  return recipeIndex.get(name) || [];
}

export const specialIngredients = (p: Persona): Persona[] =>
  (p.special || []).map((n) => BY_NAME.get(n)).filter((x): x is Persona => !!x);
