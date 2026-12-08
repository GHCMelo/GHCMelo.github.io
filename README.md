# Mapa GTA VI

Mapa interativo de fã do GTA VI para marcar coletáveis. Site estático publicado no GitHub Pages.

## Como usar
- Clique numa categoria no painel para mostrar ou esconder os marcadores dela.
- Clique num marcador e em **Marcar como coletado**. O progresso fica salvo neste navegador.
- **Importar backup** aceita o arquivo exportado em *Settings → Export* do [GTA VI Map](https://jeanropke.github.io/GTAVIMap/), e o **Exportar backup** gera um arquivo no mesmo formato.

## Atualizar os dados
```bash
python3 tools/build_data.py
```
Baixa de novo os dados abertos do GTA VI Map e regenera `data/map.json`.

## Créditos
- Dados dos marcadores: [GTA VI Map](https://jeanropke.github.io/GTAVIMap/) (jeanropke), que permite reutilizar os dados. Nenhum código do site original foi copiado.
- Imagens do mapa e ícones: Rockstar Games. Projeto de fã, sem vínculo com a Rockstar.
- Imagem do mapa só até o zoom 15 (`tiles/day.pmtiles`); nos zooms 16 e 17 ela é ampliada.
- Bibliotecas: [MapLibre GL JS](https://maplibre.org/) e [PMTiles](https://github.com/protomaps/PMTiles).
