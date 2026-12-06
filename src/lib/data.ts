import personasJson from "../data/personas.json";
import skillsJson from "../data/skills.json";
import chartJson from "../data/chart.json";

export type ResistCode = "-" | "w" | "s" | "n" | "r" | "d";

interface RawPersona {
  n: string;
  a: string;
  l: number;
  s: number[];
  r: string;
  k: [string, number][];
  i: string;
  p?: number;
  h?: [string, number];
  u?: { cat: string; txt: string };
  x?: string[];
}

export interface Persona {
  name: string;
  slug: string;
  arcana: string;
  level: number;
  stats: [number, number, number, number, number];
  resists: ResistCode[];
  /** nível 0 = inata; -1 = desbloqueio especial (Teurgia/fusão de feitiço) */
  skills: { name: string; level: number }[];
  party: boolean;
  heart?: { item: string; level: number };
  unlock?: { category: string; text: string };
  /** ingredientes de fusão especial */
  special?: string[];
}

export interface Skill {
  name: string;
  element: string;
  target: string;
  cost: string;
  effect: string;
}

export const slugify = (name: string) =>
  name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export const PERSONAS: Persona[] = (personasJson as RawPersona[]).map((p) => ({
  name: p.n,
  slug: slugify(p.n),
  arcana: p.a,
  level: p.l,
  stats: p.s as Persona["stats"],
  resists: p.r.split("") as ResistCode[],
  skills: p.k.map(([name, level]) => ({ name, level })),
  party: !!p.p,
  heart: p.h ? { item: p.h[0], level: p.h[1] } : undefined,
  unlock: p.u ? { category: p.u.cat, text: p.u.txt } : undefined,
  special: p.x,
}));

export const BY_NAME = new Map(PERSONAS.map((p) => [p.name, p]));
export const BY_SLUG = new Map(PERSONAS.map((p) => [p.slug, p]));

export const SKILLS: Record<string, Skill> = Object.fromEntries(
  Object.entries(skillsJson as Record<string, { e: string; t: string; c: string; f: string }>).map(
    ([name, s]) => [name, { name, element: s.e, target: s.t, cost: s.c, effect: s.f }],
  ),
);

/** Quem aprende cada habilidade (nome → personas com nível). */
export const LEARNED_BY: Record<string, { persona: Persona; level: number }[]> = {};
for (const p of PERSONAS) {
  for (const s of p.skills) (LEARNED_BY[s.name] ||= []).push({ persona: p, level: s.level });
}

export const CHART = chartJson as { races: string[]; table: string[][] };
export const ARCANA: string[] = CHART.races;

export const ARCANA_PT: Record<string, string> = {
  Fool: "Louco", Magician: "Mago", Priestess: "Sacerdotisa", Empress: "Imperatriz",
  Emperor: "Imperador", Hierophant: "Hierofante", Lovers: "Amantes", Chariot: "Carruagem",
  Justice: "Justiça", Hermit: "Eremita", Fortune: "Fortuna", Strength: "Força",
  Hanged: "Enforcado", Death: "Morte", Temperance: "Temperança", Devil: "Diabo",
  Tower: "Torre", Star: "Estrela", Moon: "Lua", Sun: "Sol", Judgement: "Julgamento", Aeon: "Éon",
};

const ROMAN = ["0", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII",
  "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX"];
/** Numeral da carta de tarô; Aeon não tem número no tarô tradicional. */
export const arcanaNumeral = (arcana: string) => ROMAN[ARCANA.indexOf(arcana)] ?? "";

export const RESIST_ELEMS = ["sla", "str", "pie", "fir", "ice", "ele", "win", "lig", "dar", "alm"] as const;

export const ELEM_PT: Record<string, string> = {
  sla: "Corte", str: "Impacto", pie: "Perfuração", fir: "Fogo", ice: "Gelo", ele: "Elétrico",
  win: "Vento", lig: "Luz", dar: "Trevas", alm: "Onipotente", ail: "Status", rec: "Cura",
  sup: "Suporte", spe: "Especial", pas: "Passiva",
};

export const RESIST_PT: Record<ResistCode, { short: string; long: string }> = {
  "-": { short: "—", long: "Normal" },
  w: { short: "Fraco", long: "Fraco" },
  s: { short: "Resiste", long: "Resiste" },
  n: { short: "Anula", long: "Anula" },
  r: { short: "Reflete", long: "Reflete" },
  d: { short: "Absorve", long: "Absorve" },
};

export const STAT_PT = ["Força", "Magia", "Vigor", "Agilidade", "Sorte"];

export const skillLevelLabel = (level: number) =>
  level === 0 ? "Inata" : level < 0 ? "Especial" : `Nv ${level}`;
