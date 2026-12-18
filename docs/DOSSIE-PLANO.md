# Dossiê e anotações: plano para levar à plataforma

Escrito em 2026-12-01. Parte de `docs/DOSSIE-PLATAFORMA.md` (o que o plano precisa cobrir) e do mapa do código atual. Cada fase vira uma branch e um PR; commit ao fim de cada passo.

## Decisões (2026-12-01)

| Pergunta | Decisão |
|---|---|
| Trilha | **Estender `books`** da API: capítulos já são documentos com posição, intro e progresso. Acrescentar seções (abas) e código da pasta. |
| Anotações | **Tabela nova `annotations`**, no formato do front (escopo, documento opcional, âncora por citação, cor, posição e tamanho no quadro). `highlights` e `canvas` ficam como estão. |
| Privacidade | **Só privadas** na v1. Campo `visibility` já criado, com `private` como único valor aceito. |
| localStorage | **Descartar.** `blklight-notes` e `blklight-progress` eram dados de teste; os stores passam a ler da API. |

### Livro × dossiê (2026-12-02)

A trilha usa `books` da API por enquanto, mas "livro" e "dossiê" são formatos diferentes. Um livro para contar histórias pede leitura contínua e capítulos em sequência, sem abas, quadro nem progresso por folha; o dossiê é uma trilha de estudo. Decisão: seguir sobre `books` agora e, depois, separar os dois conceitos para que ambos existam. Pode ser um tipo (`kind: book | trail`) sobre a mesma estrutura, ou entidades separadas. Isso implica renomear rotas, tabelas e tipos (`books` → nome neutro, ou `trails` próprio). Até lá, o front fala de "trilha" na interface e isola `books` na camada de API (`src/features/dossier/api.ts`), para que a troca fique num lugar só.

## O que já existe

### Front (lab)

- Dossiê: `src/components/dossier/` recebe capa, seções e folhas por props (`DossierCoverData`, `DossierSection`, `DossierSheetData<T>` em `src/features/dossier/types.ts`). Não conhece trilha; `trail-adapter.ts` converte.
- Anotações: dados em `src/features/notes/` (âncora `TextQuote`, store em localStorage); interface em `src/components/notes/`.
- Progresso: `src/features/dossier/progress-store.ts` (localStorage; lidos por documento, último lido por trilha).
- Corpo: `src/features/dossier/load-body.ts` simula a espera.

### API (`blklight-api`)

- `books` + `book_chapters` (documento, `position`, `introText`, `outroText`) + `book_progress` (último capítulo) + `book_chapter_progress` (lido por capítulo). Rotas em `/api/v1/books`: feed, `/:username/:slug` (livro com capítulos e progresso), `/me`, CRUD, capítulos (criar, editar, reordenar, remover), `PATCH /:id/progress/:chapterId`, `PATCH /:id/toc` (títulos por capítulo).
- Falta para o dossiê: seções/abas com cor, código da pasta, tipo do documento no capítulo.
- `highlights` (âncora por `nodeIndex`/offset, sempre presa a documento) e `canvas` (um quadro por workspace) não servem ao modelo do dossiê e não são tocados.
- O front não usa `books`, `highlights` nem `canvas` hoje.

## Fases

### Fase 0: anatomia do dossiê no lab (só front)

Rota nova `/lab/dossier/anatomy`: cada peça do dossiê isolada, identificada e separada por estrutura, para ajustar design e visual uma a uma antes de ligar dados reais.

- **Estrutura no topo:** árvore de composição (Dossier → Capa, Abas, Pilha → Folha → Card; Foco → Papel → Corpo; Anotações → Nota, Bolso, Quadro), com âncoras para cada peça.
- **Uma prancha por peça:** nome, arquivo, props usadas, e a peça renderizada sozinha com dados de `mock.ts`. Variações lado a lado quando existem (estados de carimbo, orelha ativa/inativa, folha com e sem intro, nota com e sem citação, skeleton do corpo).
- **Grupos:**
  - Pasta: `DossierCover`, `DossierProgress`, `DossierStamp`.
  - Navegação: `Ear`/`DossierTabs`, `DossierSidebar`, `DossierDock`.
  - Folhas: `DossierStack`, `DossierSheet`, `ArticleCard`, `BlklightPaper` (grãos de `PAPER_GRAINS`).
  - Leitura: `DossierFocus` (corpo e skeleton).
  - Anotações: `NotePaper`, `MarkerToggle`, `ReadingNotes`, `NotesPocket` (pilha), `NotesBoard` (cartão do quadro).
- **Controles da página:** tema (claro, escuro, livro) e largura (390, 768, 1440) para cada prancha.
- **Pré-requisito:** separar `reading-notes.tsx` e `notes-board.tsx` (passam de 300 linhas) e exportar peças hoje internas (`BoardCard`, `Pile`, `BodySkeleton`) para que apareçam sozinhas. Sem mudar o visual.
- **Estado (2026-12-01, branch `feat/dossie-anatomia`):** página no ar com as 5 camadas, árvore e seletor de tema. Peças extraídas: `MarkerToggle` (`marker-toggle.tsx`) e `BoardCard` (`board-card.tsx`); exportados `Pile` e `BodySkeleton`. Ficou de fora: o controle de largura (os breakpoints seguem a janela, não a prancha; usar o DevTools) e a divisão interna do `notes-board.tsx` (ainda 526 linhas). `DossierStack`, `DossierFocus` e `ReadingNotes` só aparecem na composição completa (`/lab/dossier`).
- Depois da anatomia: os ajustes de design entram aqui, incluindo as pendências de interface (capa definitiva, redesenho do bolso, editar uma marcação).

### Fase 1: API, trilha sobre `books`

- Migration (via `npm run db:generate`):
  - `book_sections` (`id`, `book_id`, `title`, `color`, `position`, timestamps; único `book_id + position`).
  - `book_chapters.section_id` (nullable, FK para `book_sections`).
  - `books.code` (nullable; código mostrado na capa da pasta).
- Rotas (autor do livro): criar, editar, reordenar e remover seções; `PATCH` de capítulo aceita `sectionId`.
- `GET /books/:username/:slug` passa a trazer `sections`, `code`, e em cada capítulo `sectionId` e `document.typeName`. Os títulos (headings) continuam vindo do `toc`.
- Tempo de leitura: conferir se `documents` já guarda contagem de palavras; se não, calcular no front quando o corpo carregar.
- Seed de desenvolvimento: um livro com seções e capítulos a partir dos documentos do `dev:seed-feed`.
- Testes de integração, incluindo autorização entre contas (`tests/integration/authorization.test.ts`).

**Estado (2026-12-01):** feito na API (branch `feat/book-sections`) e seed no front (branch `feat/dossie-seed`, `bun run dev:seed-trail`, cria a TRL-001 sobre os documentos da `feed_ana`).

- Cada capítulo traz também o autor, `publishedAt` e `authorship` do documento, para a assinatura; a capa usa o autor do livro.
- Capítulos com documento despublicado ou apagado saem do livro público.
- Tempo de leitura: `documents` não guarda contagem de palavras; o front calcula ao carregar o corpo.
- Em aberto para a Fase 3/4: todas as rotas de `books` exigem login, inclusive a leitura pública. Para o dossiê ser legível sem conta, a leitura precisa de autenticação opcional.
- Bug antigo visto e não corrigido: `addChapter` com `position` não desloca os capítulos seguintes (o `set` repete a posição). A tela de autor (Fase 5) deve tratar ou corrigir.

### Fase 2: API, `annotations`

- Tabela `annotations`: `id`, `profile_id`, `book_id` (nullable: escopo trilha), `document_id` (nullable: nota solta), `section_id` (nullable), `anchor` (jsonb `{ exact, prefix, suffix }`, nullable), `text`, `color`, `board_x`, `board_y`, `board_w`, `board_h` (nullable), `visibility` (`private`), timestamps. Índices por `profile_id + book_id` e `profile_id + document_id`.
- Rotas: `GET /annotations?bookId=&documentId=` (só as próprias), `POST`, `PATCH /:id` (texto, cor, seção, âncora, posição, tamanho), `DELETE /:id`. Dono apenas; rate limit no padrão da API; Zod como fonte única.
- Escopo fora de uma trilha: leitura avulsa usa `document_id` sem `book_id`; o quadro de uma leitura avulsa lista as notas desse documento.
- No front: `bun run gen:api`.

**Estado (2026-12-01):** feito na API, na mesma branch da Fase 1 (`feat/book-sections`, PR #9).

- Rotas: `GET /annotations?bookId=&documentId=`, `POST /annotations`, `PATCH /annotations/:id`, `DELETE /annotations/:id`. A resposta segue o tipo `Annotation` do front, com `bookId` no lugar de `scopeId`.
- Regras: livro publicado ou do próprio leitor; documento publicado ou dele; com os dois, o documento precisa ser capítulo. Seção só do livro; citação só com documento.
- Mover ou redimensionar no quadro não altera `updatedAt`. O `PATCH` aceita 300 por minuto por usuário; o front ainda precisa de debounce ao arrastar.
- Sem limite de quantidade de notas por leitor por enquanto.

### Fase 3: front com dados reais

- `src/features/dossier/api.ts` + queries TanStack (`getQueryClient`), `apiClient` com o envelope `{ data, error, message }`.
- `bookToDossier` no lugar de `trailToDossier`, mantendo as props do `Dossier` (o componente não muda).
- Notas: o store vira queries com atualização otimista; mover e redimensionar no quadro com debounce. Sai o `persist` do localStorage.
- Progresso: `PATCH /books/:id/progress/:chapterId` ao abrir um documento; lidos vêm do livro. Sai o `progress-store.ts`.
- Corpo sob demanda: `load-body.ts` busca o documento pela rota pública.
- Sem login: dossiê legível, anotações e progresso pedem login.

**Estado (2026-12-02, branch `feat/dossie-seed`):** feito, junto com a rota da Fase 4.

- `StudyDossier` (`src/components/dossier/study-dossier.tsx`) é a composição única da pasta com as notas; o lab e a trilha real a usam.
- Notas: o store continua sendo a fonte da tela; a página real conecta um `RemoteSync` (`src/features/notes/remote.ts`) que manda criações, edições com debounce de 500 ms por nota e exclusões. Edições feitas antes de a criação voltar esperam o id do servidor. Sem localStorage; o lab fica em memória.
- Progresso: ao abrir um documento, `PATCH /books/:id/progress/:chapterId`.
- Corpo: rota pública do documento, renderizado com `renderDocumentContent`.
- Conferido no Chromium com a TRL-001 (`feed_ana`): marcar e comentar, recarregar e ver a nota, mover no quadro, apagar; progresso salvo.
- Em aberto:
  - fechar a aba menos de 500 ms depois de digitar perde a última edição (sem `keepalive`);
  - textos fixos em português nos componentes do dossiê e das notas ("Abrir documento", "Marcador", "Bolso de anotações"...), fora do i18n;
  - a trilha exige login (ver Fase 1).

### Fase 4: rotas definitivas

- **Feito na Fase 3:** dossiê em `/[username]/trails/[slug]`, mantendo `?doc=slug` para o documento aberto. Conferir conflito com `/[username]/[slug]` (o segmento `trails` é estático, então não colide).
- Anotações na leitura avulsa (`/[username]/[slug]`), com o mesmo `ReadingNotes` e `renderAside`.
- `/lab/dossier` continua com dados de exemplo para estudo de design.

**Estado (2026-12-02, branch `feat/public-reading` nos dois repositórios):** feito.

- Leitura sem login: `GET /books/:username/:slug` aceita sessão opcional (progresso só para quem está logado). As outras rotas de `books` continuam exigindo sessão.
- Privacidade corrigida: o livro de um autor com perfil privado agora é 404 para quem não é o autor nem seguidor aceito (antes qualquer conta lia). Notas em livro ou documento de autor privado são recusadas do mesmo jeito.
- A trilha abre sem login: pasta e documentos sim, marcador, notas e progresso não. O fundo da pasta convida a entrar.
- Leitura avulsa (`/[username]/[slug]`): `ArticleReader` põe o marcador e as notas da margem no documento, guardadas só no documento (sem trilha), na cor do tipo. Notas feitas no mesmo documento dentro de uma trilha ficam na trilha.
- Nota sem cor passa a marcar em amarelo de marca-texto (antes `currentColor` cobria o texto).

### Fase 5: criar trilhas (autor)

- A API já tem o CRUD de livros e capítulos, mas o front não tem tela. Mínimo: criar a trilha, escolher documentos, ordenar, criar seções e associar capítulos.
- Até lá, as trilhas vêm do seed.

**Estado (2026-12-03, branch `feat/trail-authoring` nos dois repositórios):** feito.

- Decisões: trilha editável depois de publicar; só documentos do próprio autor (curadoria de outros autores fica para o futuro); ordem por botões, seletor de aba e arrastar (drag and drop nativo, sem dependência; no celular, botões).
- API: capítulos entram e saem de trilha publicada; posições reescritas em duas passadas (inserir numa posição, trocar e reordenar falhavam); remover o capítulo onde um leitor parou limpa só esse marcador; `GET /books/:id` para o autor; rascunho sem `authorship` não quebra mais a leitura.
- Front: seção "Trilhas" em `/write` (rascunho criado no clique, código sugerido); `/edit/trail/[id]` com dados salvos sozinhos, abas, documentos, nota de introdução, prévia (`/edit/trail/[id]/preview`) e publicar com confirmação. A ordem de leitura sempre segue as abas.
- Conferido no Chromium com a `feed_ana`: criar, nomear, categoria, abas, adicionar, mover por seletor, arrastar e setas, introdução, prévia, publicar e abrir a trilha pública.
- Em aberto: componentes de tela das faturas (`PageHeader`, `Panel`, `PRIMARY`…) reaproveitados a partir de `features/invoices`; mover para uma pasta comum. O seletor lista até 50 documentos (limite da API). Apagar trilha ainda não tem botão no front.

### Próximos (engatilhados em 2026-12-03, ainda sem execução)

Ordem combinada: 1) editor no formato do Sumário; 2) separar livro × dossiê (`kind`); 3) lombada na pasta; 4) estante. Estética fica com o dono; isto é estrutura.

#### 1. Editor de trilha no formato do Sumário

- A estrutura (abas e documentos) passa a ser editada no visual do Sumário: título grande, linha de meta, rótulo de aba com a cor, linhas numeradas. O autor monta o que o leitor vê.
- Componente novo reaproveitando os estilos do `DossierSidebar` (que só navega). Controles (setas, mudar de aba, remover) aparecem no hover/foco da linha; clicar no rótulo da aba edita nome e cor ali; clicar na linha abre a nota de introdução.
- **Substituído em 2026-12-18 pela mesa da trilha (item 6).** Layout: em xl, três colunas: dados da trilha (estreita) | seus documentos (busca e lista) | Sumário editável (direita, fixo na rolagem, largura do Sumário). Em lg, dados e documentos empilhados à esquerda e Sumário à direita. No celular: dados, Sumário, documentos.
- Arrastar da lista de documentos direto para uma posição no Sumário.
- Sem mudança na API.

#### 2. Livro × dossiê (feito em 2026-12-04, branches `feat/trails`)

- Decisão: entidades separadas. A API ganhou `trails`, `trail_sections`, `trail_items`, `trail_progress`, `trail_item_progress` e `trail_categories`, com rotas em `/api/v1/trails`. `books` voltou a ser só livro.
- Migration 0032 copiou para as tabelas de trilha, com os mesmos ids, todo livro que era trilha (código, abas ou notas), e moveu as notas para `annotations.trail_id`. A 0033 removeu de `books` o que era de trilha.
- Os títulos de cada documento vêm do conteúdo na leitura; trilha não guarda `toc`.
- No front, só `src/features/dossier/api.ts` fala com `/trails`; tipos e nomes passaram de `book/chapters` para `trail/items` (`TrailFull`, `trail-view.ts`).

#### 3. Lombada (dossiê e, depois, livro)

**Estado (2026-12-04, branch `feat/spine`):** estrutura feita, estética em aberto.

- `src/components/binding/spine.tsx`: `<Spine>` (etiqueta, título vertical, meta mono, Blklight e logo no pé, faixas com as cores das abas) e `spineWidth(kind, count)` (trilha 36–60 px, livro 52–110 px).
- Uma lombada nunca é vista de frente: a impressa só aparece de lado, na estante. Na pasta, `Dossier` aceita `spineWidth`: o espaço da lombada fica entre a capa e o fundo (capa, folhas viradas e orelhas giram no meio dela, em `dossier.tsx`, `dossier-stack.tsx`, `dossier-tabs.tsx`) e mostra só o vinco do papelão, com a pasta aberta. Fechada, nada aparece; no modo de uma página, fica fora da área visível.
- `StudyDossier` passa a espessura da trilha. A `<Spine>` impressa é usada pela estante e pela prancha "Spine" da anatomia (`/lab/dossier/anatomy#spine`).

- **Dados:** a v1 sai do que já existe: código, título, autor, cores das abas (faixas) e número de documentos (espessura). Cor/textura personalizadas da lombada ficam para depois, no estilo do papel dos documentos.
- **Espessura:** `spineWidth(kind, count)` com faixa por tipo: dossiê fino, crescendo pouco com os documentos; livro mais grosso, crescendo com os capítulos. Sempre entre um mínimo e um máximo.
- **Encaixe na pasta:** a dobra hoje é só ponto de giro (`SPINE` em `dossier-stack.tsx`, a partir de `PANEL_PAD_X`). Vira largura real `SPINE_W` em `geometry.ts`; `SPREAD_W` soma a lombada entre capa e fundo, e a capa gira na borda da lombada. O resto da pasta deriva de `geometry.ts` e se ajusta. No modo de uma página (celular) a lombada some.
- **Componente:** um `<Spine>` só (ex.: `src/components/binding/`), que desenha a partir de uma descrição (tipo, código, título, autor, cores, espessura). Usado pela pasta, pela estante e pelo livro.
- **Riscos:** títulos longos no texto vertical (cortar); lombada grossa aperta a pasta em telas médias (o máximo resolve).
- **Referência visual (2026-12-04):** `visual-references/dossie/exemplo-lombadas (1..3).jpeg`. Anatomia comum, de cima para baixo: etiqueta horizontal pequena (tipo/categoria) → título grande vertical (1–2 linhas) → meta mono vertical (autor · data) → editora no pé (nome vertical + logo horizontal). Fundo liso ou com manchas de cor. No Blklight: etiqueta = "Trilha"/"Livro"; título; meta = autor · código; pé = Blklight; manchas ou faixas = cores das abas.

#### 4. Estante

**Estado (2026-12-04, branches `feat/shelf`):** estrutura feita, estética em aberto.

- API: `GET /api/v1/trails?author=` com as trilhas publicadas do autor (código, quantidade de documentos, cores das abas), sessão opcional, autor privado escondido.
- Front: `/[username]/trails` mostra a estante (`src/components/binding/shelf.tsx`). Cada volume é uma caixa 3D (lombada na frente, capa na lateral): escolher um o tira da prateleira (sobe e vem para a frente, com sombra) e gira 90° para mostrar a capa (`DossierCover` em escala). O botão da capa, ou Enter, abre a trilha; "Voltar à lombada", Esc, clique fora ou outra lombada o devolvem; as setas percorrem a estante. Sem transição com movimento reduzido.
- Nicho: fundo com textura e sombra interna no alto; uma tábua por fileira (tampo claro + borda frontal); sombra de contato sob cada lombada. As fileiras quebram em vez de rolar.
- Ao abrir: painel ao lado da capa com código, contagem de documentos e abas, descrição, abas coloridas e, para quem está logado, "N/M lidos" e "Continuar de onde parou" (a API traz `description`, `sections` e `progress` na listagem).
- Teclado: uma parada só de Tab na estante (roving tabindex), setas dentro dela.
- Links: "Estante de trilhas →" no perfil e "← Estante" na trilha. `bun run dev:seed-trail` cria quatro trilhas.
- Em aberto (estética e próximos): estante no celular (lombadas mais baixas, rolagem com encaixe, capa como folha de baixo); fileiras por categoria; variação dos volumes; a rota estática `trilhas` esconde um documento cujo slug seja "trilhas".

- Fileira de lombadas (botões), no perfil ou em rota própria. Primeiro clique gira a lombada para a capa (o mesmo `DossierCover`); segundo clique, ou Enter, abre a trilha. Continuidade lombada → capa → pasta aberta com View Transition ou elemento compartilhado.
- **API:** listagem por autor com código, cores das abas, número de documentos e `kind`; hoje os cartões de livro não trazem código nem cores.
- **Acessibilidade:** cada lombada é um botão com nome completo ("TRL-001 · Desenho do zero · 7 documentos"); setas do teclado percorrem a estante; com movimento reduzido, troca suave em vez de giro. No celular, a estante rola na horizontal.

#### 5. Folhear como em um livro

**Estado (2026-12-16, branch `feat/dossier-paging`):** feito, só no front. Decisões do dono:

- **Virada:** a folha vira da direita para a esquerda e fica de costas sobre a capa. O verso (`SheetBack`) é quase liso: número, título pequeno e carimbo "Lido"; clicar nele volta uma folha. Arrastar vira a folha com o ponteiro. O canto dobrado no pé da folha também passa para a próxima, assim como as setas e Page Up/Page Down.
- **Medidas:** folha de 520px (era 600) e pasta de 550px. O corpo da folha resumo ganhou padding; timbre e rodapé mantêm a largura. Na estante, a capa da trilha segue a pasta; a do livro continua com 630px.
- **Crachá:** saiu de dentro da capa.
- **Abas das seções:** sempre 4 posições de mesmo tamanho; com mais seções, elas se revezam. O título fica em uma faixa colada na folha (`SheetEar`), sempre em uma linha: ela cresce do meio para os dois lados, sem depender do tamanho da aba, e acompanha a folha ao virar ou arrastar. O título é gravado no papel (engrave). A aba é desenhada na própria folha, frente e verso (`renderEar`); `DossierTabs` são só os botões por cima, então nada precisa imitar o giro. A ordem entre as pilhas segue o ângulo real da folha (`--turn`, em `dossier.css`). Só a ponta do número é cortada. A aba é da primeira folha da seção, como a divisória de um fichário: vira com ela, e as outras folhas da seção não têm aba. Clicar nela à esquerda volta ao começo da seção.
- **Sumário:** ganhou uma aba à direita, presente em qualquer lugar. Na primeira folha fica na capa; depois vai para a borda esquerda da tela (`DossierDock`), só com a aba para fora. A partir de uns 1900px de largura cabe aberto ao lado da pasta e já entra aberto. É o mesmo no celular e durante a leitura; a gaveta (`DossierIndexDrawer`) saiu.
- **Folha resumo:** sem tags e com introdução menor. Carimbos viraram selos adesivos metalizados (`DossierStamp` sobre `FoilSticker`), colados nas pontas do cabeçalho da folha: o do documento à esquerda, o de lido (o único holográfico) à direita. O carimbo de status saiu do sumário.
- **Abrir e fechar no meio:** a capa abre e só então as folhas viram até o documento; para fechar, as folhas voltam primeiro (`useFolderMotion`).
- **Documento aberto:** usa o mesmo papel da página pública, com o design do autor (`OpenDocument`). As folhas da pasta continuam no papel da plataforma, que passou de `DocumentPaper` para `BlklightPaper`.

#### 6. Mesa da trilha

**Estado (2026-12-18, branch `feat/trail-desk`, front e API):** feito. Spec em `docs/superpowers/specs/2026-12-17-trail-desk-design.md`. Decisões do dono: mesa com capa e folhas por aba, em vez de editar dentro da pasta; a capa aparece aberta, com lombada e contracapa.

- **Mesa (`src/features/dossier/desk/`):** `TrailDesk` é controlado por `DeskActions`. Em `/edit/trail/[id]` as ações vão para a API (`use-desk-actions.ts`); em `/lab/trail-desk` ficam em memória. As edições aparecem na hora e são salvas uma por vez.
- **Contracapa (`DossierBackCover`):** descrição, abas com a contagem, autor e código. Só existe na mesa; na estante e na leitura, a pasta não mostra as costas.
- **Folha "a escrever":** é um rascunho de verdade. O leitor só vê a folha quando o texto é publicado, e a capa conta só os publicados.
- **Selos do autor:** `required`, `deliver`, `reviewed` e `optional`, traduzidos. "Lido" é do leitor.
- **Código (`TRL-001`):** gerado pela API, por autor, e nunca repetido, nem depois de apagar uma trilha. Ninguém digita. Autores diferentes podem ter o mesmo número.
- **Despublicar:** guarda o progresso e as anotações dos leitores.

### Depois

- Fase de Leitura (sumário, ações do leitor, bloco do autor, "mais deste autor", exercícios de tutorial): plano próprio, reaproveitando o que as fases 3 e 4 criarem.
- Notas compartilhadas (`visibility` além de `private`).
- Quadro no celular (pinça, redimensionar por toque).

## Verificação por fase

- Front: `bun run typecheck`, `bun run lint`, `bun run test`; navegador nos três temas e em 390/1440.
- API: `npm test`, `npm run db:migrate` limpo, `npm run db:migrations:check` sem drift, testes de autorização.
- Fase 3 em diante: fluxo completo com a conta de seed (abrir trilha, marcar, mover nota no quadro, recarregar e ver tudo persistido).
