#!/usr/bin/env python3
"""Divide um arquivo PMTiles raster em pedaços de até 25 MiB (limite do Cloudflare Pages).

Corta por faixas de zoom e, quando uma faixa passa do limite, em tiras verticais (colunas x).
Gera os .pmtiles e um tiles.json com a lista que o mapa usa (arquivo, zooms e limites em graus).

Uso: python3 tools/split_tiles.py <entrada.pmtiles> <pasta de saída>
Requer: pip install pmtiles
"""
import json, math, sys
from pathlib import Path
from pmtiles.reader import Reader, MmapSource, all_tiles
from pmtiles.tile import zxy_to_tileid, tileid_to_zxy, Compression, TileType
from pmtiles.writer import Writer

LIMIT = 24 * 1024 * 1024  # folga sob os 25 MiB
# Faixas: (zoom mínimo, zoom máximo) de cada grupo de arquivos.
BANDS = [(8, 14), (15, 15), (16, 16), (17, 17)]


def tile_lng(x, z):
    return x / 2 ** z * 360 - 180


def tile_lat(y, z):
    n = math.pi - 2 * math.pi * y / 2 ** z
    return math.degrees(math.atan(math.sinh(n)))


def main(src, out):
    out = Path(out); out.mkdir(parents=True, exist_ok=True)
    f = open(src, "rb")
    source = MmapSource(f)
    reader = Reader(source)
    header = reader.header()
    print("entrada:", header["min_zoom"], "a", header["max_zoom"], header["tile_type"])

    # Lê todas as entradas uma vez: tile_id -> bytes
    tiles = {}
    for (z, x, y), data in all_tiles(source):
        tiles[(z, x, y)] = data
    print("blocos lidos:", len(tiles))

    manifest = []
    for zmin, zmax in BANDS:
        band = {k: v for k, v in tiles.items() if zmin <= k[0] <= zmax}
        if not band:
            continue
        # Bytes únicos por coluna x no zoom máximo da faixa (blocos repetidos contam uma vez).
        zref = zmax
        cols = {}
        seen = set()
        for (z, x, y), d in sorted(band.items(), key=lambda kv: (kv[0][1] * 2 ** (zref - kv[0][0]), kv[0])):
            xr = x * 2 ** (zref - z)
            h = hash(d)
            add = 0 if h in seen else len(d)
            seen.add(h)
            cols[xr] = cols.get(xr, 0) + add
        total = sum(cols.values())
        parts = max(1, math.ceil(total / LIMIT))
        # Corta as colunas em `parts` grupos de tamanho parecido.
        target = total / parts
        groups, cur, acc = [], [], 0
        for xr in sorted(cols):
            cur.append(xr); acc += cols[xr]
            if acc >= target and len(groups) < parts - 1:
                groups.append(cur); cur, acc = [], 0
        if cur:
            groups.append(cur)
        for gi, g in enumerate(groups):
            x0, x1 = g[0], g[-1]
            name = f"z{zmin}-{zmax}" if zmin != zmax else f"z{zmin}"
            if len(groups) > 1:
                name += f"-{gi + 1}"
            path = out / f"{name}.pmtiles"
            # Um bloco de zoom menor cobre várias colunas: entra no grupo da sua primeira coluna.
            sel = {k: v for k, v in band.items() if len(groups) == 1 or x0 <= k[1] * 2 ** (zref - k[0]) <= x1}
            write_archive(path, sel, header)
            ys = [k[2] * 2 ** (zref - k[0]) for k in sel]
            bounds = [round(tile_lng(x0, zref), 6), round(tile_lat(max(ys) + 1, zref), 6),
                      round(tile_lng(x1 + 1, zref), 6), round(tile_lat(min(ys), zref), 6)]
            size = path.stat().st_size
            print(f"{path.name}: {len(sel)} blocos, {size / 1e6:.1f} MB, x {x0}-{x1}")
            assert size <= 25 * 1024 * 1024, f"{path.name} passou de 25 MiB"
            manifest.append({"file": path.name, "minzoom": zmin, "maxzoom": zmax, "bounds": bounds})
    (out / "tiles.json").write_text(json.dumps(manifest, indent=1))
    print("tiles.json com", len(manifest), "arquivos")


def write_archive(path, sel, src_header):
    with open(path, "wb") as fo:
        w = Writer(fo)
        for (z, x, y) in sorted(sel, key=lambda k: zxy_to_tileid(*k)):
            w.write_tile(zxy_to_tileid(z, x, y), sel[(z, x, y)])
        zs = [k[0] for k in sel]
        xs = lambda z: [k[1] for k in sel if k[0] == z]
        zmax = max(zs)
        xa = xs(zmax); ya = [k[2] for k in sel if k[0] == zmax]
        hdr = {
            "tile_type": TileType.JPEG if src_header["tile_type"] == TileType.JPEG else src_header["tile_type"],
            "tile_compression": src_header.get("tile_compression", Compression.NONE),
            "min_lon_e7": int(tile_lng(min(xa), zmax) * 1e7), "max_lon_e7": int(tile_lng(max(xa) + 1, zmax) * 1e7),
            "min_lat_e7": int(tile_lat(max(ya) + 1, zmax) * 1e7), "max_lat_e7": int(tile_lat(min(ya), zmax) * 1e7),
            "center_zoom": min(zs), "center_lon_e7": int(tile_lng((min(xa) + max(xa) + 1) / 2, zmax) * 1e7),
            "center_lat_e7": int(tile_lat((min(ya) + max(ya) + 1) / 2, zmax) * 1e7),
        }
        w.finalize(hdr, {"attribution": "Rockstar Games"})


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
