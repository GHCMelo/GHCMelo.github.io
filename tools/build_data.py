#!/usr/bin/env python3
"""Baixa os dados abertos do GTA VI Map (jeanropke) e gera data/map.json.

Uso: python3 tools/build_data.py
Os dados podem ser reutilizados, conforme a seção "Use of data and source code" do site original.
Este script só lê os arquivos de dados (JSON); nenhum código do site original é copiado.
"""
import json, math, urllib.request
from pathlib import Path

SOURCE = "https://jeanropke.github.io/GTAVIMap/"
OUT = Path(__file__).resolve().parent.parent / "data" / "map.json"

GROUPS = {  # rótulos próprios, em ordem de exibição
    "exploration": "Exploração", "collectible_cards": "Cartas colecionáveis", "stunts": "Acrobacias",
    "sports": "Esportes", "waink_locations": "Waink", "racing": "Corridas", "missions": "Missões",
    "illegal_operations": "Operações ilegais", "robberies": "Roubos", "easter_eggs": "Easter eggs",
    "random_encounters": "Encontros aleatórios", "activities": "Atividades", "style": "Estilo",
    "food_drink": "Comida e bebida", "points_of_interest": "Pontos de interesse", "locations": "Locais",
    "vehicles": "Veículos: locais",
}
VEHICLE_SUB = {
    "unique": "únicos", "boats": "barcos", "trailers": "reboques", "cars_sedan": "sedãs", "cars_pickup": "picapes",
    "cars_suv": "SUVs", "motorbikes": "motos", "vans": "vans", "trucks": "caminhões", "cars_muscle": "muscle",
    "cars_sport": "esportivos", "bicycles": "bicicletas", "cars_coupe": "cupês", "industrial": "industriais",
    "planes": "aviões", "helicopters": "helicópteros", "utility": "utilitários", "cars_off_road": "off-road",
    "cars_classic": "clássicos", "cars_sport_classic": "esportivos clássicos", "law": "polícia",
    "cars_super": "super", "bus": "ônibus", "cars_custom": "customizados", "cars_hyper": "hiper",
    "cars_convertible": "conversíveis", "cars_luxury": "luxo", "cars_electric": "elétricos",
    "quadbikes": "quadriciclos", "drones": "drones", "cars_compact": "compactos", "other": "outros",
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


def main():
    pt, en = get("locales/pt.json"), get("locales/en.json")
    tr = lambda k: pt.get(k) or en.get(k) or None
    manifest = get("data/datasets.json")
    cats, by_key, total, collectible = [], {}, 0, 0
    for ds in manifest["datasets"]:
        if ds.get("mode", "base") != "base":
            continue
        for c in get(ds["path"]):
            ck = c["key"]
            cname = tr(f"base.{c.get('i18nKey', ck)}.name") or ck
            mname = tr(f"base.{c.get('markerNameI18nKey', ck)}.marker_name") if not c.get("markerNameI18nKey") else tr(f"base.{c['markerNameI18nKey']}.name")
            mdesc_default = tr(f"base.{ck}.marker_desc")
            if ds.get("defaultDescriptionI18nKey"):
                mdesc_default = mdesc_default or tr(f"base.{ds['defaultDescriptionI18nKey']}.desc")
            out = []
            for m in c["markers"]:
                if m.get("hidden"):
                    continue
                a = m.get("mapAnchor") or m
                lng, lat = to_lnglat(a["x"], a["y"])
                name = tr(f"base.{m.get('i18nKey', m['key'])}.name") or m.get("titlePt") or m.get("title")
                if m.get("descriptionI18nKey"):
                    desc = tr(f"base.{m['descriptionI18nKey']}.desc")
                else:
                    desc = tr(f"base.{m['key']}.desc") or mdesc_default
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
            label = "Veículos: " + VEHICLE_SUB.get(g[len("native_vehicle_"):], g[len("native_vehicle_"):].replace("_", " "))
        else:
            label = GROUPS.get(g) or tr(f"base.{g}.name") or g.replace("_", " ").capitalize()
        groups.append({"k": g, "n": label, "vehicle": g.startswith("native_vehicle_") or g == "vehicles"})
    for c in cats:
        total += len(c["m"])
        collectible += len(c["m"]) if c["c"] else 0
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps({"source": SOURCE, "groups": groups, "categories": cats}, ensure_ascii=False, separators=(",", ":")))
    print(f"{len(cats)} categorias, {total} marcadores, {collectible} coletáveis -> {OUT}")


if __name__ == "__main__":
    main()
