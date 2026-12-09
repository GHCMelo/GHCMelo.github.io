# Mapa GTA VI

Mapa interativo de fã do GTA VI para marcar coletáveis, em português e inglês. Site estático publicado no GitHub Pages.

## Como usar
- Clique numa categoria no painel para mostrar ou esconder os marcadores dela.
- Clique num marcador e em **Marcar como coletado**. O progresso fica salvo neste navegador.
- **Exportar backup** baixa o progresso num arquivo `.json`, e **Importar backup** carrega esse arquivo de volta.

## Atualizar os dados
```bash
python3 tools/build_data.py <URL da fonte dos dados>
```
Baixa os dados de novo e regenera `data/map.pt.json` e `data/map.en.json`.

## Créditos
- Imagens do mapa e ícones: Rockstar Games. Projeto de fã, sem vínculo com a Rockstar.
- Imagem do mapa só até o zoom 15 (`tiles/day.pmtiles`); nos zooms 16 e 17 ela é ampliada.
- Bibliotecas: [MapLibre GL JS](https://maplibre.org/) e [PMTiles](https://github.com/protomaps/PMTiles).
