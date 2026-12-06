# Mesa do livro: redesenho (mesa de produção, capas por modelo)

Data: 2026-12-06. Branch: `feat/book-desk` (front e API). Substitui a mesa feita em `fd06943`.

## Intenção

Criar um livro tem que dar prazer e ter a cara do Blklight. A primeira mesa (`fd06943`) funciona, mas o dono achou difícil de navegar:

- nada diz que a capa é clicável;
- o menu "Adicionar seção" abre para cima;
- os detalhes são um card de fatura (`Panel`) dentro de uma caixa;
- os formulários ainda copiam as faturas;
- lombada e contracapa, que importam num livro, não existem.

O dono prefere uma tela autoral a um padrão de painel. Isso dá mais trabalho, porque cada tela pede uma ideia própria, mas deixa caber ideias interessantes no Blklight.

## Metas

- O livro aparece na mesa como objeto de produção: capa aberta, ficha e páginas em ordem. Tudo à vista, sem nada escondido atrás de abas.
- A capa fica bonita sem upload.
- O editor de seção fica mais simples que o de artigo, e o corpo do texto já parece a folha do livro.

## Fora do escopo (depois)

- Código em livros (bloco de código, paginação de código longo). Trilhas servem melhor para programação.
- Divisões de parte (Parte I…).
- Composição livre de capa (arrastar elementos).
- Mudanças no leitor além da face do livro e da divisória.

## Anti-metas (falha mesmo funcionando)

- Parecer formulário de fatura: nada de `Panel`, `PageHeader` com CTA de fatura ou campos empilhados com rótulo em cima.
- Abas como navegação principal.
- Capa que depende de upload para ficar boa.
- Hífen no título da capa tipográfica.
- Texto da capa sem contraste (mínimo 4,5:1).
- Livro 3D na mesa. O 3D fica só no leitor e na prévia.

## Abordagens consideradas

- **A. Abas** (Capa · Livro · Escrever): fácil de entender e com pouco código novo, mas é o padrão de qualquer painel, deixa a capa e a escrita escondidas e não mostra o livro como objeto.
- **B. Mesa de produção** (escolhida pelo dono, "mais carisma e personalidade"): capa aberta, ficha catalográfica e espelho de páginas numa tela; a escrita abre em tela cheia.
- Livro 3D girável como navegação: descartado pelo dono. 3D só na leitura e na prévia.

Para as capas:

- **mais controles sobre o desenho atual:** rápido, mas as capas continuam parecidas;
- **modelos de capa** (escolhido);
- **composição livre:** cara e com risco de capa feia.

## Decisões do dono

### Estrutura da mesa (`/editar/livro/[id]`)

Rascunhos de referência:

- `/tmp/claude-1000/s/200330977190/scratchpad/.superpowers/brainstorm/96294-1796574581/content/book-desk-v2.html` (opção B);
- `/tmp/claude-1000/s/200330977190/scratchpad/.superpowers/brainstorm/96294-1796574581/content/cover-models-v2.html`.

Esses arquivos são temporários. O que importa deles está descrito aqui.

1. **Barra:** voltar para Escrever, estado (rascunho/publicado, salvo), Prévia e Publicar. Quando a publicação está bloqueada, o motivo aparece em texto, não só como botão desabilitado.
2. **Capa aberta**, com contracapa, lombada e capa lado a lado e planas, como a arte que vai para a gráfica:
   - cada parte se edita no próprio lugar: título e autor na capa, sinopse na contracapa;
   - um rótulo sob cada parte diz o que ela é e convida a editar;
   - a lombada tem largura fixa, sem depender do número de páginas;
   - abaixo dela ficam os controles da capa (ver Capas).
3. **Ficha catalográfica** ao lado da capa, escrita como a página de créditos de um livro ("Ribeiro, Ana. *Título* / Ana Ribeiro. — blklight.dev, 2026."):
   - categoria, tags e a face do livro ficam no próprio texto da ficha;
   - abaixo dela, a lista do que falta para publicar.
4. **Espelho do livro:** miniaturas das páginas das seções, na ordem de leitura:
   - cada miniatura mostra o tipo (dedicatória em itálico, sumário automático com linhas, capítulo com número e título);
   - a ordem muda arrastando, e também pelo teclado;
   - seção vazia aparece apagada; o sumário é marcado como "automático";
   - um "+" no fim adiciona página (os tipos, mais "capítulo de um texto publicado");
   - separadores leves dividem antes dos capítulos, capítulos e depois dos capítulos;
   - remover pede confirmação.
5. **Escrita:** clicar numa página abre o editor da seção em tela cheia, com "← Mesa", "Capítulo N de M · Salvo" e anterior/próximo.

### Editor da seção

- Mantém o formato do editor de artigo (barra, menu de seleção, `/`, alça de bloco), sem o painel de temas e design.
- O corpo é a folha do livro:
  - textura de papel e a largura e margens da página do leitor;
  - a face do livro, entrelinha 1,78 e recuo;
  - a folha cresce para baixo, sem paginar. As páginas existem só no leitor e na prévia.
- Ferramentas: parágrafo, itálico, negrito, subtítulo (níveis 2 e 3), citação, imagem e **divisória**.
  - Saem: título 1 (o título do capítulo já é o 1), listas, bloco de código, destaque e alinhamento.
  - A divisória substitui a linha horizontal (`hr`). No editor e no leitor ela aparece como `* * *` centrado, com espaço em volta.
- Capítulo ligado a texto publicado: segue só para leitura, com o link para editar o artigo e os campos de abertura e fechamento (como hoje), já no visual novo.

### Face do livro

- Três faces: serif (Crimson Pro, padrão), sans (Inter) e mono (JetBrains Mono).
- A escolha é por livro e vale no editor, na prévia e no leitor.
- A face da capa continua sendo escolhida na capa.

### Capas

Três modos, todos mostrados como capa aberta:

1. **Modelos:**
   - **Tipográfica:** o título grande ocupa a capa. Quebra só entre palavras, sem hífen, e o tamanho da letra diminui até a maior palavra caber. A lombada leva a cor de destaque. Opções: face, fundo, destaque, caixa alta.
   - **Moldura:** filete duplo, ornamento e título centrado. Opções: face, cor do tecido, cor do filete, ornamento (❦ ◇ ✦ ou nenhum).
   - **Faixa:** uma tarja de cor corre pela capa aberta inteira, horizontal ou diagonal, e o título fica sobre ela. Opções: direção, posição, cor da faixa e do fundo, face.
   - **Padrão:** uma estampa geométrica gerada a partir do título, contínua pela capa aberta, com o título num rótulo. Tem "sortear de novo". Opções: estampa (círculos, grade e mais), duas cores e fundo, face.
2. **Simples:** uma cor qualquer, livre. A cor do texto sai sozinha com contraste mínimo de 4,5:1.
3. **Upload:** imagem na capa (o modelo atual, com foco, sombra e filtro). Fica num canto ("usar uma imagem…"), nunca em destaque.

**Lombada na estante** (decisão do dono, 2026-12-06): a lombada do livro na estante segue o desenho da capa (cores, faixa, estampa, logo) e tem largura fixa. Livros ganham um componente de lombada próprio; a lombada das trilhas (`src/components/binding/spine.tsx`, papelão com largura pela contagem) não muda.

**Marca:** a lombada e a contracapa levam só o logo do Blklight (`public/blklight-black.svg`, invertido em fundo escuro), sem a palavra "Blklight".

## Decisões tomadas por mim (corrigíveis)

- **Contracapa:**
  - a sinopse é a `description` do livro, a mesma que a estante mostra; não há campo novo;
  - a contracapa também mostra o logo e um código de barras decorativo;
  - sem sinopse, ela fica lisa com o logo.
- **Lombada:** título, sobrenome do autor e o logo. Sem campo próprio; segue o modelo.
- **Conteúdo com ferramentas removidas:** o editor do livro mantém as extensões de lista, título 1, código e alinhamento carregadas, para o conteúdo antigo abrir e salvar intacto. Só não as oferece no `/` nem no menu. Sem conversão nem perda.
- **Ordem do espelho:** livre, como a API já permite. Os separadores são calculados a partir da ordem: antes do primeiro capítulo, entre o primeiro e o último capítulo, depois do último. Uma dedicatória entre capítulos fica dentro da faixa dos capítulos.
- **Faces da capa = faces do livro:** serif (Crimson Pro), sans (Inter) e mono. Na migração, `garamond` vira `serif`. A face do livro fica em `books.face` (`serif | sans | mono`, padrão `serif`).
- **Contraste automático** em todos os modelos, não só no simples. A semente da estampa fica em `coverStyle`.
- **Sobrenome na ficha:** a última palavra do nome de exibição.
- **Apagar e endereço:** "Apagar livro" fica no fim da ficha, como ação discreta com confirmação. O slug aparece na ficha como o endereço do livro (`blklight.dev/ana/livros/<slug>`) e pode ser editado ali.
- **Livros existentes:** `cover_style` com imagem vira o modo upload; sem imagem, vira o modo simples com a cor antiga da paleta. Nada se perde.
- **Estante e leitor:** usam o mesmo desenho de capa (`BookCover` passa a desenhar a capa a partir do modo e do modelo). A estante mostra a lombada desenhada; a contracapa aparece quando o livro abre no leitor ou na prévia.

## Restrições

- Next 16, React 19, Tailwind v4, Base UI e next-intl. Os textos ficam nos três idiomas, com pt-br como fonte.
- Os dados da capa ficam em `books.cover_style` (jsonb). A face do livro precisa de um campo no livro (API: `books.face` ou dentro de um estilo do livro). Isso é migração drizzle no blklight-api, com `db:generate` e `db:migrations:check`.
- Divisória: a API guarda TipTap JSON. `horizontalRule` pode continuar sendo o nó, só que desenhado como `* * *`. Isso evita migrar conteúdo.
- Acessibilidade:
  - foco visível;
  - reordenar pelo teclado no espelho;
  - os rótulos das partes da capa funcionam como botões com nome;
  - contraste automático do texto.
- Claro e escuro, e celular: o espelho vira rolagem lateral e a capa aberta encolhe ou rola.

## Deixado para quem constrói

- Os algoritmos de estampa e as cores das variações de cada modelo. Os rascunhos são o ponto de partida.
- Como o título se edita na capa: campo sobre a capa ou edição no lugar.
- A biblioteca do arrastar no espelho (`motion` `Reorder` já está instalada).
- A ordem dos commits e dos passos.
