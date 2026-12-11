# DESIGN.md · Mapa GTA VI (GHCMelo)

> Se este arquivo e o código discordarem, o código vale até a pessoa decidir. Anote o conflito em Perguntas em aberto.

## Product
Mapa interativo de fã do GTA VI, site estático no GitHub Pages. Uso pessoal: marcar coletáveis e acompanhar o progresso. Código e visual próprios. Principal tarefa da tela: achar um coletável no mapa e marcá-lo com um clique.

## Audience and voice
O dono do site e outros jogadores. Português (Brasil) e inglês, frases curtas e diretas. Nomes dos itens vêm dos dados no idioma escolhido.

## Mood
Palavras: escuro, discreto, o mapa em primeiro plano. Nunca como: um site cheio de anúncios, painéis neon, interface que esconde o mapa.

## Brand
Sem logo nem marca. Fundo grafite quase preto, superfícies um pouco mais claras (assumed). Um acento só, para progresso e itens marcados: verde suave (assumed). Fonte: a do sistema (assumed). Ícones dos marcadores: os ícones do jogo que vêm com os dados.

## References
- Mapa de coletáveis de referência: pegar a organização geral, com painel de categorias ao lado e mapa ocupando o resto, contadores por categoria e marcar no popup. Evitar os anúncios, a densidade de opções de debug e copiar o visual dele.

## Constraints
Desktop primeiro (1280 px), funcional no celular (painel vira gaveta). Só tema escuro. Contraste WCAG AA no texto. Movimento só onde ajuda (abrir painel, voar até um item). Anúncios do AdSense permitidos, sem cobrir o mapa nem o painel de categorias.

## Decisions log
- 2026-12-08: Tema escuro e discreto, escolhido pela pessoa.
- 2026-12-08: A referência vale só para a organização da tela.
- 2026-12-08: Bases visuais em css/tokens.css (guia em guide.html), aprovadas.
- 2026-12-08: Categorias coletáveis visíveis por padrão; veículos (mais de 400 categorias) num grupo recolhido, para não poluir o mapa.
- 2026-12-08: Marcados ficam com 35% de opacidade, com opção de escondê-los; o acento verde marca só progresso e itens coletados.
- 2026-12-08: O backup guarda também chaves que este mapa não mostra, para o arquivo voltar inteiro.
- 2026-12-08: Código do AdSense adicionado para verificar o site (o briefing dizia "sem anúncios"; mudou por decisão da pessoa).
- 2026-12-08: Inglês adicionado. Seletor PT/EN discreto no topo do painel, começa pelo idioma do navegador e lembra a escolha; o selecionado usa fundo cinza, sem o verde, que fica só para progresso.
- 2026-12-08: A busca encontra categorias e itens pelo nome. Com busca ativa, o mapa mostra só o que bate; os itens aparecem numa lista no topo (até 50), e clicar voa até o item e abre o popup.
- 2026-12-08: Cartão para compartilhar (estilo Wrapped): botão discreto sob o progresso, popup com prévia, Compartilhar (celular), Baixar imagem e Copiar link. Imagem 4:5 (1080×1350), para ocupar mais espaço no feed do Facebook e do Reddit, com o link ghcmelo.github.io em destaque para divulgar o site.
- 2026-12-08: Só o cartão usa o visual pôr do sol de Vice City (tokens --card-*), escolhido pela pessoa para chamar atenção no feed; o site continua escuro e discreto.
- 2026-12-08: Estados do cartão: nada coletado vira "Começando agora" com as maiores coleções; 100% vira "Leonida completa!"; títulos diminuem para caber.
- 2026-12-08: O cartão sempre mostra as Cartas colecionáveis na primeira linha, somando os 18 conjuntos (482 cartas), a pedido da pessoa; as outras 3 linhas são as categorias com mais progresso.
- 2026-12-08: Imagem do mapa só até o zoom 15 (49 MB). Zooms 16 e 17 ampliam a imagem do 15, porque passariam do limite do GitHub Pages.
- 2026-12-08: Cartão refeito (opção C, escolhida pela pessoa): fundo sólido roxo escuro e um pedaço real do mapa de Vice City bem apagado, sumindo do topo até o meio, no lugar do pôr do sol que cortava a lista. Lista sem caixa, barras em rosa, amarelo só no link, faixa do link encostada embaixo. Por quê: legibilidade e o link como único destaque.
- 2026-12-08: Ícone das cartas colecionáveis em amarelo (branco do ícone tingido de #ffd23f, contorno preto mantido), como no jogo. Vale no mapa, no painel e no cartão.
- 2026-12-08: Contagem de visitas com GoatCounter (mapa-gta6.goatcounter.com), sem cookies, para não precisar de aviso de consentimento.
- 2026-12-08: SEO (auditoria claude-seo, nota 43): título e descrição longos, canonical, Open Graph com images/og.png no estilo do cartão, JSON-LD WebApplication, robots.txt, sitemap.xml e um diálogo "Sobre o mapa" com texto e perguntas no HTML. Por quê: o conteúdo só existia depois do JavaScript e os links compartilhados saíam sem prévia.

## Open questions
- Cor de acento verde e fonte do sistema (assumed).
- Muitas linhas verdes no painel quando todas as categorias coletáveis estão visíveis. Vale um estado selecionado mais discreto?
- Incluir a camada de mapa noturno? Seriam mais uns 45 MB.
- 2026-12-08 — Favicon: pino de mapa amarelo (`--card-link`) sobre o roxo do cartão (`--card-bg`), em favicon.ico (16/32/48), PNG 32, apple-touch-icon 180 e icon-512. Por quê: o site não tinha ícone; usa as mesmas cores do cartão e da theme-color.
- 2026-12-09 — Cartão de progresso: lista fixa com quatro grupos (Exploração, Cartas colecionáveis, Acrobacias, Waink), barras de cantos retos, sem o título "Mais avançadas" e sem a linha "X categorias completas". Por quê: pedido do dono; a lista fica igual para todos e mais fácil de comparar.
- 2026-12-09 — Cantos retos em todo o sistema: `--radius-sm`, `--radius-md` e `--radius-full` agora valem 0 (botões, campos, popup, diálogo, barra de progresso, controles do mapa). Por quê: o GTA usa cantos retos em caixas de diálogo e menus; os tokens continuam, para voltar atrás num lugar só.
- 2026-12-09 — Topo do painel: a busca ganhou lupa e 44px de altura; "Esconder coletados", "Mostrar só coletáveis" e "Esconder tudo" foram para um menu aberto por um ícone de filtro ao lado da busca, com um ponto verde quando "Esconder coletados" está ligado. Atalho "/" foca a busca. Por quê: o dono queria mais destaque para a busca e menos texto em volta (opção B do quadro de propostas, com ícone em vez do texto "Filtros").
- 2026-12-10 — Botão "Só/Todas" em cada categoria: "Só" mostra apenas aquela categoria; na categoria isolada vira "Todas" (verde) e devolve as categorias que estavam visíveis antes. No computador aparece ao passar o mouse ou com o teclado; no celular fica sempre visível. Largura fixa para nada se mexer. Por quê: pedido do dono, inspirado no mapa da GTABase.
- 2026-12-10 — Ícone em cada grupo da lista (Exploração, Cartas, Acrobacias…): o ícone do jogo da maior categoria do grupo, à esquerda do nome; a seta de abrir/fechar passou para a direita, depois do contador. O grupo "Itens" da busca usa uma lupa. Por quê: pedido do dono, para a lista ficar mais fácil de ler, como na GTABase; usa os ícones que o site já tem.
- 2026-12-10 — "Só/Todas" passou para dentro da linha da categoria: no computador aparece no lugar do contador ao passar o mouse; na categoria isolada e no celular a linha abre espaço à direita e o contador continua visível. Por quê: o espaço reservado fora da linha deixava a lista recuada em relação aos títulos dos grupos.
- 2026-12-11 — Página Tenebrae Lux (tenebrae-lux.html): a pessoa associa cada um dos 7 objetos das ruínas a um símbolo (paleta com 9 símbolos redesenhados a partir de prints do jogo, ou desenho/print próprio), monta a ordem do poema tocando nos objetos e lê a sequência da ponte. Nada é resolvido automaticamente. Salvo no navegador; "Nova tentativa" limpa tudo. Link no rodapé do painel. Por quê: pedido do dono; os símbolos e o poema mudam a cada tentativa, então só a pessoa pode associar.
