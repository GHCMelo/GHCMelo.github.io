// Onde ficam as imagens do mapa.
// CDN vazio: usa o arquivo único tiles/day.pmtiles deste site (zoom até 15).
// CDN preenchido (pasta v1/ publicada no Cloudflare Pages): usa os 13 arquivos abaixo (zoom até 17).
// A lista vem de tools/split_tiles.py (tiles.json).
(() => {
  const CDN = "";
  if (!CDN) return;
  window.TILE_BASE = CDN;
  window.TILE_FILES = [
    {"file":"z8-14.pmtiles","minzoom":8,"maxzoom":14,"bounds":[-1.40625,0.0,0.0,1.406109]},
    {"file":"z15-1.pmtiles","minzoom":15,"maxzoom":15,"bounds":[-1.40625,0.0,-0.65918,1.406109]},
    {"file":"z15-2.pmtiles","minzoom":15,"maxzoom":15,"bounds":[-0.65918,0.0,0.0,1.406109]},
    {"file":"z16-1.pmtiles","minzoom":16,"maxzoom":16,"bounds":[-1.40625,0.0,-0.741577,1.406109]},
    {"file":"z16-2.pmtiles","minzoom":16,"maxzoom":16,"bounds":[-0.741577,0.0,-0.593262,1.406109]},
    {"file":"z16-3.pmtiles","minzoom":16,"maxzoom":16,"bounds":[-0.593262,0.0,0.0,1.406109]},
    {"file":"z17-1.pmtiles","minzoom":17,"maxzoom":17,"bounds":[-1.40625,0.0,-0.848694,1.406109]},
    {"file":"z17-2.pmtiles","minzoom":17,"maxzoom":17,"bounds":[-0.848694,0.0,-0.766296,1.406109]},
    {"file":"z17-3.pmtiles","minzoom":17,"maxzoom":17,"bounds":[-0.766296,0.0,-0.700378,1.406109]},
    {"file":"z17-4.pmtiles","minzoom":17,"maxzoom":17,"bounds":[-0.700378,0.0,-0.639954,1.406109]},
    {"file":"z17-5.pmtiles","minzoom":17,"maxzoom":17,"bounds":[-0.639954,0.0,-0.576782,1.406109]},
    {"file":"z17-6.pmtiles","minzoom":17,"maxzoom":17,"bounds":[-0.576782,0.0,-0.505371,1.406109]},
    {"file":"z17-7.pmtiles","minzoom":17,"maxzoom":17,"bounds":[-0.505371,0.0,0.0,1.406109]},
  ];
})();
