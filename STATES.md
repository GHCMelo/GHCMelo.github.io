# Estados · Tela do mapa

## Dados
- **Carregando (aplica):** mapa com fundo grafite e o painel mostrando "Carregando dados…" no lugar da lista, com o mesmo tamanho.
- **Vazio, nada marcado (aplica):** progresso em 0/2.527, categorias com 0/N. Uma linha curta explica que dá para importar o backup do GTA VI Map.
- **Muitos itens (aplica):** 17.274 marcadores e 626 categorias. Grupos recolhíveis; veículos (mais de 400 categorias) num grupo "Veículos" recolhido por padrão. Marcadores agrupados em zoom distante.
- **Nomes longos (aplica):** nomes de categoria com reticências numa linha e o nome inteiro no title; no popup o nome quebra linha.
- **Tudo coletado numa categoria (aplica):** contador em verde (N/N).
- **Busca sem resultado (aplica):** "Nenhuma categoria com esse nome." e botão Limpar.

## Sistema
- **Não carregou os dados (aplica):** faixa no topo do painel "Não foi possível carregar os dados." com botão Tentar de novo.
- **Imagem do mapa não carregou (aplica):** os marcadores continuam sobre o fundo; aviso discreto no mapa.
- **Offline (não aplica à parte):** cai em "Não carregou".
- **Armazenamento do navegador indisponível (aplica):** faixa "O navegador não está salvando o progresso." (ex.: modo anônimo bloqueado).

## Atividade
- **Importar backup (aplica):** diálogo de confirmação dizendo que substitui o progresso atual; depois, aviso "Backup importado: X itens marcados".
- **Backup inválido (aplica):** aviso inline no diálogo "Esse arquivo não é um backup válido." e o progresso fica intacto.
- **Exportar (aplica):** baixa o .json no mesmo formato do GTA VI Map.
- **Desfazer marcação (aplica):** clicar de novo em "Coletado ✓" desmarca.

## Pessoas
- **Outra pessoa / outro aparelho (não aplica):** uso pessoal, progresso só neste navegador. Para levar a outro aparelho: exportar e importar.
- **Outra aba aberta (aplica, simples):** a aba recarrega o progresso quando volta a ficar visível.

## Interação
- **Hover, foco, selecionado:** vêm das regras de interação das bases.
- **Celular (aplica):** painel vira gaveta de baixo com botão "Categorias"; popup ocupa a largura.
- **Itens escondidos nos dados (744 com hidden) (aplica):** ficam fora do mapa, como no site original.
