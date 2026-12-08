# DESIGN.md · Mapa GTA VI (GHCMelo)

> Se este arquivo e o código discordarem, o código vale até a pessoa decidir. Anote o conflito em Perguntas em aberto.

## Product
Mapa interativo de fã do GTA VI, site estático no GitHub Pages. Uso pessoal: marcar coletáveis e acompanhar o progresso. Usa os dados abertos do GTA VI Map (jeanropke), com código e visual próprios. Principal tarefa da tela: achar um coletável no mapa e marcá-lo com um clique.

## Audience and voice
O dono do site, jogador. Português (Brasil), frases curtas e diretas. Nomes dos itens vêm dos dados em pt-BR.

## Mood
Palavras: escuro, discreto, o mapa em primeiro plano. Nunca como: um site cheio de anúncios, painéis neon, interface que esconde o mapa.

## Brand
Sem logo nem marca. Fundo grafite quase preto, superfícies um pouco mais claras (assumed). Um acento só, para progresso e itens marcados: verde suave (assumed). Fonte: a do sistema (assumed). Ícones dos marcadores: os ícones do jogo que vêm com os dados.

## References
- GTA VI Map (jeanropke): pegar a organização geral, com painel de categorias ao lado e mapa ocupando o resto, contadores por categoria e marcar no popup. Evitar os anúncios, a densidade de opções de debug e copiar o visual dele.

## Constraints
Desktop primeiro (1280 px), funcional no celular (painel vira gaveta). Só tema escuro. Contraste WCAG AA no texto. Movimento só onde ajuda (abrir painel, voar até um item). Sem anúncios nem rastreamento.

## Decisions log
- 2026-12-08: Tema escuro e discreto, escolhido pela pessoa.
- 2026-12-08: Referência é o próprio GTA VI Map, só na organização.
- 2026-12-08: Bases visuais em css/tokens.css (guia em guide.html), aprovadas.
- 2026-12-08: Categorias coletáveis visíveis por padrão; veículos (mais de 400 categorias) num grupo recolhido, para não poluir o mapa.
- 2026-12-08: Marcados ficam com 35% de opacidade, com opção de escondê-los; o acento verde marca só progresso e itens coletados.
- 2026-12-08: Backup no mesmo formato do GTA VI Map, guardando chaves desconhecidas, para o arquivo funcionar nos dois sites.
- 2026-12-08: Imagem do mapa só até o zoom 15 (49 MB). Zooms 16 e 17 ampliam a imagem do 15, porque passariam do limite do GitHub Pages.

## Open questions
- Cor de acento verde e fonte do sistema (assumed).
- Muitas linhas verdes no painel quando todas as categorias coletáveis estão visíveis. Vale um estado selecionado mais discreto?
- Incluir a camada de mapa noturno? Seriam mais uns 45 MB.
