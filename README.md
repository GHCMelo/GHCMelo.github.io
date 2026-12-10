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

## Imagens do mapa

- `tiles/day.pmtiles`: zooms 8 a 15, servido pelo GitHub Pages (usado enquanto `CDN` em `js/tiles-config.js` estiver vazio).
- `tools/split_tiles.py`: divide um PMTiles raster em arquivos de até 25 MiB, por zoom e por tiras verticais, e gera `tiles.json`. Os arquivos (zooms 8 a 17) vão para uma pasta `v1/` no Cloudflare Pages, com o `_headers` de cache de 1 ano.
- Para trocar de servidor, preencha `CDN` em `js/tiles-config.js` com o endereço da pasta `v1/`. Se os arquivos forem regerados, publique numa pasta nova (`v2/`), porque o cache é de 1 ano.

## Publicar uma mudança

O GitHub Pages deixa o navegador guardar CSS e JS por 10 minutos. Ao mudar qualquer arquivo em `css/` ou `js/`, troque o `?v=...` em todos os links do `index.html` e no `fetch` dos dados em `js/app.js` (por exemplo, a data do dia e uma letra), senão quem já visitou pode ver a página nova com o estilo antigo.
