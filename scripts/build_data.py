"""Converte os dados P3R do megaten-fusion-tool (domínio público) para o formato do Velvet Compendium.

Uso: python3 -I build_data.py <pasta-dados-p3r> <skill-effects.json> <saida-dir>
"""
import json
import sys
from pathlib import Path

src = Path(sys.argv[1])
effects_path = Path(sys.argv[2])
out = Path(sys.argv[3])
out.mkdir(parents=True, exist_ok=True)

load = lambda name: json.loads((src / name).read_text(encoding="utf-8"))
demons = load("demon-data.json")
party = load("party-data.json")
skills = load("skill-data.json")
chart = load("fusion-chart.json")
specials = load("special-recipes.json")
unlocks = load("demon-unlocks.json")
effect_tpl = json.loads(effects_path.read_text(encoding="utf-8"))

# ---------- traduções ----------
SUBJ = {
    "-kaja effects": "efeitos -kaja", "-kaja effects on self": "efeitos -kaja em si",
    "-kunda effects": "efeitos -kunda", "Almighty": "Onipotente", "Charm": "Charme",
    "Confuse": "Confusão", "Dark": "Trevas", "Dark instakill": "morte instantânea de Trevas",
    "Distress": "Aflição", "Dizzy": "Tontura", "Down": "Queda", "Elec": "Elétrico",
    "Fear": "Medo", "Fire": "Fogo", "Freeze": "Congelamento", "HP + SP restore": "recuperação de HP + SP",
    "HP costs": "custos de HP", "HP recovery skill costs": "custo das habilidades de cura",
    "HP restore": "recuperação de HP", "Ice": "Gelo", "Instakill": "morte instantânea",
    "Light": "Luz", "Light instakill": "morte instantânea de Luz", "Pierce": "Perfuração",
    "Poison": "Veneno", "Rage": "Fúria", "SP costs": "custos de SP", "SP restore": "recuperação de SP",
    "Shock": "Choque", "Slash": "Corte", "Strike": "Impacto", "Wind": "Vento",
    "ailment": "status negativo", "ailments": "status negativos",
    "all ailments except Dizzy": "todos os status, exceto Tontura",
    "all weakness dmg taken": "dano recebido em fraquezas",
    "ally crit rate against foes with ailments": "crítico dos aliados contra inimigos com status",
    "attack": "ataque", "crit rate": "taxa de crítico", "current HP": "HP atual",
    "defense": "defesa", "dmg dealt": "dano causado", "dmg taken": "dano recebido",
    "during Full Moon": "na lua cheia", "during New Moon": "na lua nova", "exp": "EXP",
    "hit and evasion": "precisão e evasão", "incoming crit rate": "crítico recebido",
    "incoming hit rate": "precisão inimiga", "instakill": "morte instantânea", "magic": "mágico",
    "multi-target skill": "habilidade em área", "non-Almighty magic": "mágico (exceto Onipotente)",
    "on Downed foes": "contra inimigos caídos", "phys": "físico",
    "single-target skill": "habilidade em alvo único", "striking weakness": "ao acertar fraqueza",
    "survive": "sobrevive", "when Enraged": "quando enfurecido",
    "when receiving Shift": "ao receber Shift", "when receiving Shift from Aigis": "ao receber Shift da Aigis",
    "Resist Elec for 3 turns": "resistência a Elétrico por 3 turnos",
    "Resist Fire for 3 turns": "resistência a Fogo por 3 turnos",
    "Resist Ice for 3 turns": "resistência a Gelo por 3 turnos",
    "Resist Wind for 3 turns": "resistência a Vento por 3 turnos",
    "Slash, Strike, Pierce": "Corte, Impacto, Perfuração",
    "Fire, Ice, Wind, Elec, Light, Dark": "Fogo, Gelo, Vento, Elétrico, Luz, Trevas",
}
WORDS = {"Distress": "Aflição", "Confuse": "Confusão", "Charm": "Charme", "Rage": "Fúria",
         "Fear": "Medo", "Freeze": "Congelamento", "Shock": "Choque", "Poison": "Veneno",
         "Down": "Queda", "Dizzy": "Tontura"}


def subj(s: str) -> str:
    if s in SUBJ:
        return SUBJ[s]
    if ", " in s and all(p in WORDS for p in s.split(", ")):
        return ", ".join(WORDS[p] for p in s.split(", "))
    return s  # nomes de habilidades (Tarukaja, Diarahan...) ficam como no jogo


TPL = {
    "Exact": "$1% de chance de $2", "ElemBoost": "dano de $2 x$1", "Base": "$2",
    "DodgeElem": "evasão contra $2 x$1", "CureAilment": "remove $2", "AutoSkill": "começa a batalha com $2",
    "PersonaKaja": "$2 x$1 por 3 turnos", "AilmentBoost": "chance de $2 x$1", "Times": "$2 x$1",
    "ResistElem": "dano de $2 recebido x$1", "NullElem": "anula dano de $2", "ResistAilment": "suscetibilidade a $2 x$1",
    "NullAilment": "impede $2", "RepelElem": "reflete dano de $2", "DrainElem": "absorve dano de $2",
    "InvigorateN": "$1 de $2 a cada turno", "ElemBreak": "remove resistência a $2 por 3 turnos",
    "Recarm": "revive com $1% de $2", "PersonaCounterN": "$1% de chance de refletir dano $2",
    "RegenerateN": "$1% de $2 a cada turno", "GrowthN": "$1% de $2 quando não está equipado",
    "Plus": "$2 +$1%", "FracDamage": "reduz $2 em $1%", "FoulBreathN": "aumenta suscetibilidade a $2 por 3 turnos",
    "PersonaLifeDrainN": "$1 de dano, com $2", "ElemCharge": "próximo ataque $2 causa x$1 de dano",
    "ElemKarn": "reflete o próximo ataque $2", "LifeAidN": "$1% de $2 após a batalha",
    "InstakillWhen": "$1% de morte instantânea com $2", "Endure": "sobrevive com 1 HP a um golpe fatal (1x por batalha)",
    "EnduringSoul": "sobrevive com HP cheio a um golpe fatal (1x por batalha)", "HealBoost": "poder de $2 x$1",
}
RAW = {
    "dmg dealt x$1 $2": "dano x$1 $2", "ignores resistances": "ignora resistências",
    "$1% $2, ignores resistances": "$1% de chance de $2, ignora resistências",
    "$1% chance to endure $2": "$1% de chance de resistir a $2",
    "$2 +$1% for 3 turns": "$2 +$1% por 3 turnos",
    "ignores resistances, ignores orders for a time": "ignora resistências; por um tempo ignora ordens",
    "$1 $2 when receiving Shift": "$1 de $2 ao receber Shift",
    "$1% $2, user's HP reduced to 1": "revive aliados com $1% de $2; o usuário fica com 1 HP",
    "Next $2 attack x$1 dmg and crit up": "próximo ataque $2 causa x$1 de dano e tem mais crítico",
    "Fully reveal the affinities of 1 foe.": "Revela todas as afinidades de 1 inimigo.",
    "Return to the entrance of Tartarus.": "Volta para a entrada do Tártaro.",
    "Prevents detection by enemies until entering battle or changing floors.": "Inimigos não detectam o grupo até a próxima batalha ou andar.",
    "Fully reveals the current floor and provides a shortcut to the next floor.": "Revela o andar inteiro e abre atalho para o próximo.",
    "Increases party's Attack, Defense, and Accuracy/Evasion in the next battle.": "Aumenta ataque, defesa e precisão/evasão do grupo na próxima batalha.",
    "Inflicts Distress on all foes on the current floor.": "Causa Aflição em todos os inimigos do andar.",
    "$1% $2 + Sukukaja": "$1% de $2 + Sukukaja",
    "9999 $2, reduces user's HP and SP to 1": "9999 de $2; HP e SP do usuário caem para 1",
    "Grants 1 random positive effect to all allies.": "Dá 1 efeito positivo aleatório a todos os aliados.",
    "Grants 1 random enhanced positive effect to all allies.": "Dá 1 efeito positivo reforçado aleatório a todos os aliados.",
    "$2 to self, ignores resistances": "$2 em si mesmo, ignora resistências",
    "$2 x$1 but cannot dodge": "$2 x$1, mas não pode esquivar",
    "$2 recovery time x$1": "tempo de recuperação de $2 x$1",
    "$2 recovery time reduced to $1 turn": "recupera de $2 em $1 turno",
    "$2 +$1%, overwrites Crit Rate Boost": "$2 +$1% (substitui Crit Rate Boost)",
    "$1 $2 to ally when Shifting to them": "$1 de $2 ao aliado que recebe o Shift",
    "$2 +$1%, crit dmg dealt x1.2": "$2 +$1%, dano crítico x1.2",
    "$2 +$1%, crit dmg dealt x1.4": "$2 +$1%, dano crítico x1.4",
}
TARGET = {"-": "Si mesmo", "1 foe": "1 inimigo", "All foes": "Todos os inimigos", "1 ally": "1 aliado",
          "All allies": "Todos os aliados", "Party": "Grupo", "Universal": "Todos", "Rand allies": "Aliados aleatórios"}
UNLOCK_CAT = {"Story Progression": "História", "Maxed Social Link": "Social Link no máximo",
              "Maxed Teammate Link": "Vínculo com colega no máximo", "Downloadable Content": "DLC"}


def unlock_text(cond: str) -> str:
    if cond.startswith("Clear Elizabeth's Request #"):
        return "Concluir o pedido #" + cond.rsplit("#", 1)[1] + " da Elizabeth"
    if cond.endswith(" Rank 10"):
        return "Social Link " + cond[:-8] + " no rank 10"
    if cond.endswith(" Max Link"):
        return "Vínculo com " + cond[:-9] + " no máximo"
    if cond == "Max all Social Links":
        return "Todos os Social Links no máximo"
    if cond.startswith("Persona "):
        return "DLC " + cond
    return "Chegar em " + cond  # bloco + andar do Tártaro


def effect_pt(row) -> str:
    rank, cost, power, min_h, max_h, acc, crit, mod = row["b"]
    subject, cond, _card = row["c"]
    tpl = TPL.get(cond[3:], effect_tpl.get(cond[3:], cond)) if cond.startswith("FMT") else RAW.get(cond, cond)
    base_mod = int(mod)
    mod_s = f"{mod if base_mod < 1000 else round((base_mod - 1000) / 100, 2):g}"
    parts = []
    if power:
        parts.append(f"poder {power}")
    if min_h != max_h:
        parts.append(f"{min_h}–{max_h} golpes")
    elif max_h >= 2:
        parts.append(f"{max_h} golpes")
    if not (acc == 0 or 90 <= acc <= 110):
        parts.append(f"{acc}% de precisão")
    if crit > 5:
        parts.append(f"{crit}% de crítico")
    if cond != "-":
        parts.append(tpl.replace("$1", mod_s).replace("$2", subj(subject)))
    text = ", ".join(parts)
    return text[:1].upper() + text[1:] if text else ""


def cost_pt(cost: int) -> str:
    if cost == 0:
        return ""
    if cost < 1000:
        return f"{cost}% HP"
    if cost < 2000:
        return f"{cost - 1000} SP"
    return "Teurgia"


# ---------- habilidades ----------
skill_out = {}
for row in skills.values():
    name, elem, target = row["a"]
    skill_out[name] = {
        "e": elem,
        "t": TARGET.get(target, target),
        "c": cost_pt(row["b"][1]),
        "f": effect_pt(row),
        "r": row["b"][0],
    }

# ---------- personas ----------
unlock_of = {}
for group in unlocks:
    for names, cond in group["conditions"].items():
        for n in names.split(","):
            unlock_of[n] = {"cat": UNLOCK_CAT.get(group["category"], group["category"]), "txt": unlock_text(cond)}

personas = []
used_skills = set()


def add(name, d, is_party):
    sk = sorted(d["skills"].items(), key=lambda kv: kv[1])
    for s, _ in sk:
        used_skills.add(s)
    p = {
        "n": name,
        "a": d["race"].removesuffix(" P"),
        "l": d["lvl"],
        "s": d["stats"],
        "r": d.get("resists", "-" * 10),
        "k": [[s, (0 if lv < 1 else (lv if lv < 100 else -1))] for s, lv in sk],
        "i": d.get("inherits", ""),
    }
    if is_party:
        p["p"] = 1
    if d.get("heart"):
        p["h"] = [d["heart"], d["heartlvl"]]
    if name in unlock_of:
        p["u"] = unlock_of[name]
    if name in specials:
        p["x"] = specials[name]
    personas.append(p)


for name, d in demons.items():
    add(name, d, False)
for name, d in party.items():
    add(name, d, True)

order = {r: i for i, r in enumerate(chart["races"])}
personas.sort(key=lambda p: (order.get(p["a"], 99), p["l"], p["n"]))

missing = sorted(s for s in used_skills if s not in skill_out)
if missing:
    print("AVISO habilidades sem dados:", missing)
skill_out = {k: v for k, v in skill_out.items() if k in used_skills}

(out / "personas.json").write_text(json.dumps(personas, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
(out / "skills.json").write_text(json.dumps(skill_out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
(out / "chart.json").write_text(json.dumps(chart, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
untranslated = sorted({r["c"][1] for r in skills.values() if not r["c"][1].startswith("FMT") and r["c"][1] not in RAW and r["c"][1] != "-"})
print(f"{len(personas)} personas, {len(skill_out)} habilidades; sem tradução: {untranslated}")
