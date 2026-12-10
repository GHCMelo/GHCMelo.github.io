#!/usr/bin/env python3
"""Baixa os arquivos de dados (JSON) da fonte e gera data/map.pt.json e data/map.en.json.

Uso: python3 tools/build_data.py <URL da fonte dos dados>
   ou: MAP_DATA_SOURCE=<URL> python3 tools/build_data.py
"""
import json, math, os, sys, urllib.request
from pathlib import Path

SOURCE = (sys.argv[1] if len(sys.argv) > 1 else os.environ.get("MAP_DATA_SOURCE", "")).rstrip("/") + "/"
if SOURCE == "/":
    sys.exit(__doc__)
OUT_DIR = Path(__file__).resolve().parent.parent / "data"
LANGS = ("pt", "en")

# Rótulos próprios dos grupos, em ordem de exibição: (português, inglês)
GROUPS = {
    "exploration": ("Exploração", "Exploration"), "collectible_cards": ("Cartas colecionáveis", "Collectible cards"),
    "stunts": ("Acrobacias", "Stunts"), "sports": ("Esportes", "Sports"), "waink_locations": ("Waink", "Waink"),
    "racing": ("Corridas", "Racing"), "missions": ("Missões", "Missions"),
    "illegal_operations": ("Operações ilegais", "Illegal operations"), "robberies": ("Roubos", "Robberies"),
    "easter_eggs": ("Easter eggs", "Easter eggs"), "random_encounters": ("Encontros aleatórios", "Random encounters"),
    "activities": ("Atividades", "Activities"), "style": ("Estilo", "Style"),
    "food_drink": ("Comida e bebida", "Food and drink"), "points_of_interest": ("Pontos de interesse", "Points of interest"),
    "locations": ("Locais", "Locations"), "vehicles": ("Veículos: locais", "Vehicles: locations"),
}
VEHICLE_PREFIX = ("Veículos: ", "Vehicles: ")
VEHICLE_SUB = {
    "unique": ("únicos", "unique"), "boats": ("barcos", "boats"), "trailers": ("reboques", "trailers"),
    "cars_sedan": ("sedãs", "sedans"), "cars_pickup": ("picapes", "pickups"), "cars_suv": ("SUVs", "SUVs"),
    "motorbikes": ("motos", "motorcycles"), "vans": ("vans", "vans"), "trucks": ("caminhões", "trucks"),
    "cars_muscle": ("muscle", "muscle"), "cars_sport": ("esportivos", "sports"), "bicycles": ("bicicletas", "bicycles"),
    "cars_coupe": ("cupês", "coupes"), "industrial": ("industriais", "industrial"), "planes": ("aviões", "planes"),
    "helicopters": ("helicópteros", "helicopters"), "utility": ("utilitários", "utility"),
    "cars_off_road": ("off-road", "off-road"), "cars_classic": ("clássicos", "classics"),
    "cars_sport_classic": ("esportivos clássicos", "sports classics"), "law": ("polícia", "law enforcement"),
    "cars_super": ("super", "super"), "bus": ("ônibus", "buses"), "cars_custom": ("customizados", "custom"),
    "cars_hyper": ("hiper", "hyper"), "cars_convertible": ("conversíveis", "convertibles"),
    "cars_luxury": ("luxo", "luxury"), "cars_electric": ("elétricos", "electric"),
    "quadbikes": ("quadriciclos", "quad bikes"), "drones": ("drones", "drones"),
    "cars_compact": ("compactos", "compacts"), "other": ("outros", "other"),
}


def get(path):
    with urllib.request.urlopen(SOURCE + path, timeout=60) as r:
        return json.load(r)


def to_lnglat(x, y):
    # Mesma projeção dos blocos do mapa: grade Web Mercator, zoom base 8.
    n = 2 ** 8
    r = (127 + (x + 15872) / 24576) / n
    i = (127 + (13312 - y) / 24576) / n
    return round(r * 360 - 180, 6), round(math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * i)))), 6)


def build(lang, datasets, locales):
    li = LANGS.index(lang)
    primary, other = locales[lang], locales["en" if lang == "pt" else "pt"]
    tr = lambda k: primary.get(k) or other.get(k) or None
    cats, by_key = [], {}
    for ds, categories in datasets:
        for c in categories:
            ck = c["key"]
            cname = tr(f"base.{c.get('i18nKey', ck)}.name") or ck
            mname = tr(f"base.{c['markerNameI18nKey']}.name") if c.get("markerNameI18nKey") else tr(f"base.{ck}.marker_name")
            mdesc_default = tr(f"base.{ck}.marker_desc")
            if ds.get("defaultDescriptionI18nKey"):
                mdesc_default = mdesc_default or tr(f"base.{ds['defaultDescriptionI18nKey']}.desc")
            out = []
            for m in c["markers"]:
                if m.get("hidden"):
                    continue
                a = m.get("mapAnchor") or m
                lng, lat = to_lnglat(a["x"], a["y"])
                title = (m.get("titlePt") or m.get("title")) if lang == "pt" else (m.get("title") or m.get("titlePt"))
                name = tr(f"base.{m.get('i18nKey', m['key'])}.name") or title
                if m.get("descriptionI18nKey"):
                    own = tr(f"base.{m['descriptionI18nKey']}.desc")
                else:
                    own = tr(f"base.{m['key']}.desc")
                # Dica de onde procurar: quando existe, substitui a descrição genérica da categoria
                hint = tr(f"base.{m.get('i18nKey', m['key'])}.hint")
                if hint:
                    desc = "\n\n".join(dict.fromkeys(x for x in (hint, own) if x))
                else:
                    desc = own or mdesc_default
                row = [m["key"], lng, lat, name if name and name != mname else None, desc or None]
                if m.get("doorCode"):
                    row.append({"code": m["doorCode"]})
                out.append(row)
            if not out:
                continue
            g = c.get("group") or "other"
            if ck in by_key:  # categorias repetidas entre arquivos: juntar
                by_key[ck]["m"] += out
                continue
            entry = {"k": ck, "g": g, "i": c.get("icon") or ck, "n": cname, "d": tr(f"base.{ck}.desc") or None,
                     "mn": mname, "c": bool(c.get("collectible")), "m": out}
            by_key[ck] = entry
            cats.append(entry)
    groups = []
    for g in dict.fromkeys([*GROUPS, *sorted({c["g"] for c in cats})]):
        if not any(c["g"] == g for c in cats):
            continue
        if g.startswith("native_vehicle_"):
            sub = g[len("native_vehicle_"):]
            label = VEHICLE_PREFIX[li] + (VEHICLE_SUB[sub][li] if sub in VEHICLE_SUB else sub.replace("_", " "))
        else:
            label = GROUPS[g][li] if g in GROUPS else (tr(f"base.{g}.name") or g.replace("_", " ").capitalize())
        groups.append({"k": g, "n": label, "vehicle": g.startswith("native_vehicle_") or g == "vehicles"})
    out_file = OUT_DIR / f"map.{lang}.json"
    out_file.write_text(json.dumps({"groups": groups, "categories": cats}, ensure_ascii=False, separators=(",", ":")))
    total = sum(len(c["m"]) for c in cats)
    collectible = sum(len(c["m"]) for c in cats if c["c"])
    print(f"{lang}: {len(cats)} categorias, {total} marcadores, {collectible} coletáveis -> {out_file}")


def main():
    locales = {lang: get(f"locales/{lang}.json") for lang in LANGS}
    manifest = get("data/datasets.json")
    datasets = [(ds, get(ds["path"])) for ds in manifest["datasets"] if ds.get("mode", "base") == "base"]
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for lang in LANGS:
        build(lang, datasets, locales)


if __name__ == "__main__":
    main()
