import { describe, expect, it } from "vitest";
import { BY_NAME } from "./data";
import { arcanaResult, fuse, recipesFor } from "./fusion";

const P = (n: string) => {
  const p = BY_NAME.get(n);
  if (!p) throw new Error(`Persona não encontrado: ${n}`);
  return p;
};

describe("tabela de arcanos", () => {
  it("é simétrica e usa a tabela do P3R", () => {
    expect(arcanaResult("Fool", "Magician")).toBe("Hierophant");
    expect(arcanaResult("Magician", "Fool")).toBe("Hierophant");
    expect(arcanaResult("Fool", "Priestess")).toBe("Magician");
    expect(arcanaResult("Fool", "Fool")).toBeNull();
  });
});

describe("fusão", () => {
  it("Pixie + Orpheus segue a média de nível", () => {
    const r = fuse(P("Pixie"), P("Orpheus"));
    expect(r).not.toBeNull();
    expect(r!.level).toBeGreaterThan((P("Pixie").level + P("Orpheus").level) / 2);
  });

  it("receitas especiais de 2 ingredientes têm prioridade", () => {
    expect(fuse(P("Rangda"), P("Barong"))?.name).toBe("Shiva");
    expect(fuse(P("Orpheus"), P("Thanatos"))?.name).toBe("Messiah");
  });

  it("Persona de fusão especial não aparece em fusão normal", () => {
    expect(recipesFor("Alice")).toHaveLength(0);
  });

  it("party e o mesmo Persona não fundem", () => {
    expect(fuse(P("Pixie"), P("Pixie"))).toBeNull();
    expect(fuse(P("Pixie"), P("Hermes"))).toBeNull();
  });

  it("todas as receitas geradas batem com a fusão direta", () => {
    for (const name of ["Jack Frost", "Unicorn", "Odin"]) {
      for (const [a, b] of recipesFor(name)) expect(fuse(a, b)?.name).toBe(name);
    }
  });

  it("mesmo arcano nunca devolve um ingrediente", () => {
    const r = fuse(P("Orpheus"), P("Slime"));
    if (r) expect(["Orpheus", "Slime"]).not.toContain(r.name);
  });
});
