# Mesa do livro (redesenho): plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Trocar a mesa do livro atual (trilho + painéis) por uma mesa de produção com quatro partes:
- capa aberta editável no lugar;
- ficha catalográfica;
- espelho de páginas;
- escrita em tela cheia.

Junto vêm capas por modelo, face do livro (serif/sans/mono) e editor enxuto com divisória.

**Architecture:**
- **API (blklight-api):** ganha `books.face` e um `cover_style` novo (modo + modelo + cores hex), mais uma migração manual que converte os estilos antigos.
- **Desenho da capa:** um único motor desenha a capa por partes (contracapa, lombada, capa) a partir do `CoverStyle`. A mesa, a estante e o leitor usam o mesmo motor.
- **Mesa:** vira componentes pequenos em `src/features/books/desk/`. A escrita abre por `?secao=<id>` na mesma rota.

**Tech Stack:**
- Next 16 / React 19 / TS strict;
- Tailwind v4, Base UI e next-intl (pt-br fonte, en-us e es-419 com as mesmas chaves);
- TipTap, `motion` (`Reorder`) e TanStack Query;
- Vitest/jsdom;
- API: Fastify, drizzle-orm/drizzle-kit e zod.

**Spec:** `docs/superpowers/specs/2026-12-06-book-desk-redesign-design.md`

## Global Constraints

- Branch `feat/book-desk` nos dois repositórios. Commit ao fim de cada task, sem o `.gitignore` do front (mudança do dono).
- Front, ao fim de cada task: `bun run typecheck`, `bun run lint`, `bun run test`. API: `npm test`, `npm run db:migrations:check`.
- Migrações: `npm run db:generate` e depois `npm run db:migrate`. SQL de dados só em `drizzle/migrations/manual/`, aplicado com um script node usando a lib `postgres` e o env de `.env.development` (não há `psql`).
- Textos de UI só via next-intl, nos três idiomas. Nada de texto fixo no componente.
- Não usar `Panel`, `PageHeader`, `PRIMARY` nem `CTA` de `@/features/invoices` na mesa. Navegação principal sem abas.
- Faces: `serif` = Crimson Pro (`--font-crimson`, padrão), `sans` = Inter (`--font-inter`), `mono` = JetBrains Mono (`--font-mono`).
- Título da capa tipográfica nunca hifeniza: `hyphens: none`, quebra só entre palavras.
- Texto sobre a cor da capa com contraste ≥ 4,5:1 em todos os modos (`getAccessibleTextColor` de `src/components/document/color-utils.ts`).
- Marca na lombada e na contracapa: só o logo `public/blklight-black.svg` (com `invert` quando o texto é claro), sem a palavra "Blklight".
- Lombada de livro com largura fixa: `BOOK_SPINE_W = 96`, em unidades da capa de 630×808. Lombada de trilha (`spine.tsx`) não muda.
- O livro não é 3D na mesa.
- Foco visível em tudo que é clicável. Reordenar também funciona pelo teclado. Claro e escuro.
- Playwright: screenshots em `.playwright-mcp/`; login de teste `feed_ana` (ver `.dev-accounts.md`).

## Review Focus

1. **Título enorme ou palavra única muito longa** ("Anticonstitucionalissimamente") na capa tipográfica: a fonte encolhe até a palavra caber, sem hífen e sem vazar. Teste em Task 3.
2. **Cor clara personalizada** (`#ffffff`, `#f5e663`) ou escura no modo simples e nos modelos: o texto troca para escuro ou claro e nunca fica ilegível. Teste em Task 3.
3. **Livro com `cover_style` antigo** (`palette`, `face: "garamond"`), seja livro não migrado ou resposta em cache: a capa desenha sem quebrar, porque `normalizeCoverStyle` aceita o formato antigo. Teste em Task 3.
4. **Remover o sumário e depois reordenar pelo teclado** no espelho: a ordem salva bate com a ordem mostrada, e o "+" volta a oferecer o sumário. Teste em Task 7.
5. **Sair da escrita com texto ainda não salvo** (← Mesa ou próximo): o texto pendente é salvo antes de trocar. O `OwnText` atual já faz o flush ao desmontar, e o teste fica em Task 8.

---

### Task 1: API: face do livro e `cover_style` novo (blklight-api)

**Files:**
- Modify: `src/features/books/books.schema.ts` (coluna `face`)
- Modify: `src/features/books/books.zod.ts:18-28` (novo `coverStyleSchema`, `face` em create/update)
- Modify: `src/features/books/books.service.ts` (`face` em create, update e `getMyBooks`)
- Modify: `src/features/books/books.read.service.ts` (`face` em `loadBookFull`, na estante e no feed)
- Create: `drizzle/migrations/0035_*.sql` (gerado)
- Create: `drizzle/migrations/manual/0003_books_cover_style_v2.sql`
- Modify: `API_REFERENCE.md` (seção Books)
- Test: `tests/integration/books.chapters.test.ts`

**Interfaces:**
- Produces:
  - `books.face`: `text not null default 'serif'`, com check `face in ('serif','sans','mono')`;
  - o campo `face` sai em toda resposta que já tem `coverStyle`;
  - o novo `coverStyle` é este (zod `.strict()`, hex `^#[0-9a-fA-F]{6}$`):

```ts
type CoverStyle = {
  mode: "model" | "plain" | "image";
  model?: "typographic" | "frame" | "band" | "pattern";
  face?: "serif" | "sans" | "mono";
  background?: string; // hex
  accent?: string;     // hex
  uppercase?: boolean;                                // typographic
  ornament?: "fleuron" | "diamond" | "star" | "none"; // frame
  bandDirection?: "horizontal" | "diagonal";          // band
  bandAt?: number;                                    // band, 10..90 (% da altura)
  pattern?: "circles" | "grid" | "stripes";           // pattern
  seed?: number;                                      // pattern, inteiro 0..2^31
  wrap?: boolean;                                     // image corrida pela capa aberta
  layout?: "top" | "center" | "bottom";               // image
  align?: "left" | "center";                          // image
  shade?: "none" | "soft" | "strong";                 // image
  filter?: "none" | "grayscale" | "sepia";            // image
  focus?: "top-left" | "top" | "top-right" | "left" | "center" | "right" | "bottom-left" | "bottom" | "bottom-right";
};
```

- [ ] **Step 1:** Escrever o teste `it("keeps the book's face and the new cover style")` em `books.chapters.test.ts`. Ele cria um livro e confere `face === 'serif'`. Depois faz PATCH com `{ face: 'mono', coverStyle: { mode: 'model', model: 'band', background: '#1b1f2a', accent: '#e0902f', bandDirection: 'diagonal', bandAt: 40 } }` e confere os dois campos em `GET /books/:id`. Por fim, PATCH com `coverStyle: { mode: 'plain', palette: 'ink' }` → 400, e PATCH com `background: 'red'` → 400.
- [ ] **Step 2:** `npm test -- books.chapters` deve FALHAR: `face` vem undefined.
- [ ] **Step 3:** Implementar o schema, o zod e os services; rodar `npm run db:generate` e `npm run db:migrate`.
- [ ] **Step 4:** Escrever `manual/0003_books_cover_style_v2.sql` e aplicar no banco de dev. Ele converte linhas com `cover_style` antigo (sem a chave `mode`):
  - se `cover_image_url` não for nulo: `{mode:'image', layout, align, shade, filter, focus, face}`;
  - senão: `{mode:'plain', background, face}`;
  - `face`: `crimson` e `garamond` viram `serif`, `mono` fica `mono`;
  - `background` vem da paleta: oxblood `#4a2522`, ink `#1b1f2a`, forest `#1f3a2a`, ochre `#c2902f`, paper `#ede8dc`; o padrão é oxblood.

  O SQL é idempotente: só toca linhas onde `cover_style ? 'mode'` é falso.
- [ ] **Step 5:** `npm test` passa (a suíte inteira) e `npm run db:migrations:check` não acusa drift.
- [ ] **Step 6:** Atualizar `API_REFERENCE.md` (tabela de `coverStyle` e `face`) e fazer o commit: `feat(books): book face and cover style by mode and model`.

### Task 2: Front: tipos e api

**Files:**
- Modify: `src/types/api.types.ts:695-749` (`CoverStyle` novo igual ao da Task 1, `BookFace`, `face` em Create/UpdateBookRequest)
- Modify: `src/features/books/api.ts` (`face: BookFace` em `BookFull`, `BookShelf`, `MyBook`)
- Modify: fixtures em `tests/features/books/*.test.tsx` (`face: "serif"`, `coverStyle` novo ou null)

**Interfaces:**
- Produces: `export type BookFace = "serif" | "sans" | "mono"`; `export interface CoverStyle {…}` exatamente como na Task 1.

- [ ] **Step 1:** Atualizar os tipos. `bun run typecheck` vai listar os usos quebrados (`cover-studio.tsx`, `book-cover.tsx`). Nessa task, só os tipos e as fixtures; os componentes quebrados ficam com `// @ts-expect-error` NÃO. Em vez disso, a Task 2 termina junto com a Task 3, num commit só, se o typecheck exigir.
- [ ] **Step 2:** Fazer o commit junto com a Task 3.

### Task 3: Motor da capa (front, contracapa, lombada)

**Files:**
- Create: `src/components/binding/cover/style.ts`
- Create: `src/components/binding/cover/pattern.ts`
- Create: `src/components/binding/cover/title-fit.ts`
- Create: `src/components/binding/cover/cover-part.tsx`
- Create: `src/components/binding/cover/jacket.tsx`
- Modify: `src/components/binding/book-cover.tsx` (vira um invólucro de `CoverPart part="front"` + botão abrir opcional)
- Delete: `src/features/books/editor/cover-studio.tsx` (substituído na Task 6)
- Test: `tests/components/binding/cover.test.tsx`

**Interfaces:**
- Consumes: `CoverStyle` e `BookFace` (Task 2).
- Produces:
  - `style.ts`:
    - `export const BOOK_SPINE_W = 96;` e `export const COVER_W = 630, COVER_H = 808;`;
    - `export function normalizeCoverStyle(raw: unknown, hasImage: boolean): ResolvedCover`: aceita o formato antigo e o novo. Sem estilo, o padrão é `{mode: hasImage ? "image" : "model", model: "frame", background: "#1b2a4a", accent: "#c9a44c"}`;
    - `ResolvedCover` = `CoverStyle` com `mode`, `face`, `background`, `accent` e `ink` sempre presentes;
    - `ink`: `getAccessibleTextColor(background)`, ou branco sobre imagem;
    - `export const FACE_FAMILY: Record<BookFace, string>`.
  - `pattern.ts`: `export function patternShapes(seed: number, kind: "circles" | "grid" | "stripes", width: number, height: number): Shape[]`, com `Shape = { t: "circle" | "rect" | "line" | "half"; x: number; y: number; s: number; c: 0 | 1 }`. É determinístico: o PRNG xorshift sai do seed. A estampa cobre a capa aberta inteira (`COVER_W*2 + BOOK_SPINE_W` × `COVER_H`). Os algoritmos dos rascunhos servem de ponto de partida.
  - `export function seedFrom(title: string): number`: hash FNV-1a.
  - `title-fit.ts`: `export function titleSize(title: string, opts: { width: number; max: number; min: number; em: number }): number`. Devolve o maior tamanho ≤ `max` em que a palavra mais longa cabe em `width`, usando `em` como largura média de um caractere em fração do tamanho; nunca menos que `min`.
  - `cover-part.tsx`: `export function CoverPart({ part, data, style }: { part: "front" | "spine" | "back"; data: BookCoverData & { blurb?: string | null }; style: ResolvedCover })`. Desenha na escala real: front e back em 630×808, spine em 96×808.
    - Os modelos seguem a spec: tipográfica, moldura, faixa e padrão.
    - A faixa e a estampa usam coordenadas da capa aberta, e cada parte mostra só a sua fatia via `viewBox`.
    - A lombada leva o título vertical, o sobrenome do autor e o logo.
    - A contracapa leva o blurb, o logo e um código de barras decorativo.
  - `jacket.tsx`: `export function Jacket({ data, style, scale, renderPart? }: {…; renderPart?: (part, node) => ReactNode })`. Põe back, spine e front em linha, escalados. `renderPart` deixa a mesa envolver cada parte com o botão de editar.
  - `BookCover`: mantém as props atuais (`cover`, `style`, `openLabel`, `onOpen`) e chama `normalizeCoverStyle`.
  - `export function BookSpine({ cover, style }: { cover: BookCoverData; style?: CoverStyle | null })` em `book-cover.tsx`.

- [ ] **Step 1: testes que falham**, em `tests/components/binding/cover.test.tsx`:
  - `titleSize("Anticonstitucionalissimamente", { width: 520, max: 120, min: 28, em: 0.55 })` dá ≤ 520/(29*0.55) e ≥ 28;
  - `titleSize("Cadernos", …)` dá `120` (o max);
  - `normalizeCoverStyle({ mode: "plain", background: "#ffffff" }, false).ink` dá `"#1A1A1A"`;
  - com `background: "#1b1f2a"`, `ink` dá `"#FFFFFF"`;
  - `normalizeCoverStyle({ palette: "ink", face: "garamond" }, false)` dá `{ mode: "plain", face: "serif", background: "#1b1f2a" }`;
  - `normalizeCoverStyle(null, true).mode` dá `"image"`;
  - `patternShapes(7, "grid", 1356, 808)` é igual a uma segunda chamada com os mesmos argumentos; com seed 8, o resultado é diferente;
  - render de `<BookCover cover={{title:"Um livro", author:"Ana"}} style={{mode:"model", model:"typographic"}} />` dá um elemento com o texto "Um livro" e `style.hyphens === "none"`.
- [ ] **Step 2:** `bun run test tests/components/binding/cover.test.tsx` deve FALHAR: os módulos não existem.
- [ ] **Step 3:** Implementar `style.ts`, `pattern.ts`, `title-fit.ts`, `cover-part.tsx`, `jacket.tsx`, `BookCover` e `BookSpine`.
- [ ] **Step 4:** O teste passa. Typecheck e lint limpos, ainda sem `cover-studio.tsx`. A mesa atual perde o estúdio e mostra só os detalhes até a Task 6; isso é aceitável dentro da branch.
- [ ] **Step 5:** Commit (com a Task 2): `feat(books): cover engine with models, open jacket and fixed spine`.

### Task 4: Estante e leitor usam o motor; face do livro no leitor

**Files:**
- Modify: `src/components/binding/shelf.tsx` (`ShelfItem.spineNode?: ReactNode`; se existir, é renderizado no lugar de `<Spine data>`)
- Modify: `src/app/[username]/livros/page.tsx` (`spineWidth: BOOK_SPINE_W * scale` da estante, onde `scale` é a mesma escala usada para a altura da lombada na estante; `spineNode: <BookSpine …/>`)
- Modify: `src/features/books/reader/paging.ts` (`BookPage` ganha `{ kind: "back" }` como última página)
- Modify: `src/features/books/reader/book-reader.tsx` (desenha a contracapa via `CoverPart part="back"` na página `back`; `data-face={book.face}` no palco)
- Modify: `src/features/books/reader/page-turner.css` (`.font-book[data-face="sans"]` usa `--font-inter` com entrelinha 1.7; `[data-face="mono"]` usa `--font-mono` com 0.92em e entrelinha 1.75; `.bt-flow hr` vira `* * *` centrado, sem borda e com margem 1.4em)
- Test: `tests/features/books/paging.test.ts`, `tests/features/books/book-reader.test.tsx`

**Interfaces:**
- Consumes: `BookSpine`, `CoverPart`, `normalizeCoverStyle` e `BOOK_SPINE_W` (Task 3).
- Produces: `bookPages(counts)` agora termina com `{ kind: "back" }`.

- [ ] **Step 1: testes que falham:**
  - paging: `bookPages([1,2])` tem `at(-1)` igual a `{ kind: "back" }` e comprimento 5;
  - reader: o contador mostra "/ 5" no fixture atual (era 4). Depois de `End`, aparece o texto do blurb (`book.description = "Uma sinopse"` no fixture);
  - reader com `face: "mono"`: o elemento `.font-book` tem `data-face="mono"`.
- [ ] **Step 2:** Rodar e confirmar que FALHAM.
- [ ] **Step 3:** Implementar. Na estante, conferir no navegador que a lombada mostra o modelo e que a capa puxada segue igual.
- [ ] **Step 4:** Testes passam. Commit: `feat(books): shelf spine and back cover follow the cover; book face in the reader`.

### Task 5: Editor enxuto do livro

**Files:**
- Modify: `src/components/escrever/editor-toolbar.tsx`:
  - novo bloco `divider` (mesmo comando de `rule`);
  - `BOOK_INSERT_GROUPS`;
  - `EditorBlockMenu` ganha a prop `groups?: BlockGroup[]` (padrão `INSERT_GROUPS`);
  - `EditorBubbleMenu` ganha a prop `variant?: "document" | "book"`; no `book` esconde riscado, destaque, código e alinhamento.
- Modify: `src/components/escrever/slash-command.tsx` (`SlashCommand` ganha `addOptions() { return { groups: INSERT_GROUPS } }`; `filterGroups(query, groups = INSERT_GROUPS)`; os itens e o `SlashMenu` usam `this.options.groups`)
- Modify: `src/components/escrever/use-document-tiptap.ts` (opção `variant?: "document" | "book"`; no `book`, `SlashCommand.configure({ groups: BOOK_INSERT_GROUPS })`. As extensões continuam todas carregadas, para o conteúdo antigo abrir intacto)
- Modify: `src/i18n/messages/*.json` (`blocks.divider`, `blocks.dividerHint`)
- Test: `tests/components/escrever/book-editor.test.ts`

**Interfaces:**
- Produces: `export const BOOK_INSERT_GROUPS: BlockGroup[]` = text: `paragraph`, `heading2`, `heading3`; blocks: `blockquote`, `divider`; media: `image`. Também `useDocumentTiptap({ …, variant })`.

- [ ] **Step 1: teste que falha:**
  - `filterGroups("", BOOK_INSERT_GROUPS).flatMap(g => g.blocks).map(b => b.id)` dá `["paragraph","heading2","heading3","blockquote","divider","image"]`;
  - `filterGroups("codigo", BOOK_INSERT_GROUPS)` dá `[]`;
  - `filterGroups("divis", BOOK_INSERT_GROUPS)` contém `divider`.
- [ ] **Step 2:** Rodar e confirmar que FALHA.
- [ ] **Step 3:** Implementar. O editor de artigo não muda: `variant` padrão `document`, com os grupos de hoje.
- [ ] **Step 4:** Testes passam; a suíte inteira também (os testes do editor de documento ficam iguais). Commit: `feat(editor): lean book variant with divider`.

### Task 6: Mesa: capa aberta editável e controles da capa

**Files:**
- Create: `src/features/books/desk/jacket-editor.tsx`
- Create: `src/features/books/desk/cover-controls.tsx`
- Create: `src/features/books/desk/use-book-save.ts`
- Test: `tests/features/books/desk-cover.test.tsx`

**Interfaces:**
- Consumes: `Jacket`, `normalizeCoverStyle` e `seedFrom` (Task 3); `updateBook` e `ownBookKey`.
- Produces:
  - `useBookSave(book: BookFull, onSaveState: (s: SaveState) => void)` devolve `(patch: UpdateBookRequest) => void`. Junta os patches e salva 800 ms depois do último, atualizando o cache `ownBookKey`. Usa `SaveState` de `src/features/dossier/editor/trail-fields`.
  - `JacketEditor({ book, onSaveState })`:
    - capa aberta na escala 0.55;
    - cada parte é um botão com nome e um rótulo embaixo ("Contracapa · sinopse", "Lombada", "Capa · título e autor");
    - clicar na capa abre a edição do título no lugar (input sobreposto, mesma face, Enter ou blur salva);
    - clicar na contracapa abre o textarea da sinopse (`description`, máx. 500);
    - a lombada só mostra.
  - `CoverControls({ style, onChange })`:
    - trilho de modos: "Modelos", "Simples" e o link discreto "usar uma imagem…";
    - em Modelos, miniaturas das quatro capas (com `CoverPart front` em 0.12) e as opções do modelo:
      - typographic: caixa alta;
      - frame: ornamento;
      - band: direção e posição;
      - pattern: estampa e "sortear de novo" (`seed = random`);
    - comum a todos: face (3) e cores (`<input type="color">` para fundo e destaque, mais seis amostras);
    - em Simples: a cor e a face;
    - em imagem: o `CoverUrlDialog` existente, mais foco, sombra, filtro, layout, alinhamento e "correr pela capa aberta".

- [ ] **Step 1: testes que falham:**
  - render de `JacketEditor`;
  - clicar no botão "Capa · título e autor", digitar "Novo título" e dar Enter faz `updateBook` (mock) ser chamado em até 1 s com `{ title: "Novo título" }`;
  - em `CoverControls`, clicar "Faixa" e depois "Diagonal" chama `onChange` com `{ mode: "model", model: "band", bandDirection: "diagonal" }` (objeto contendo isso);
  - escolher fundo `#ffffff` no modo Simples deixa o texto da capa (prévia) com `color` `#1A1A1A`.
- [ ] **Step 2:** Rodar e confirmar que FALHA.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** Testes passam. Commit: `feat(books): open-jacket cover editing on the desk`.

### Task 7: Mesa: ficha catalográfica e espelho

**Files:**
- Create: `src/features/books/desk/catalog-card.tsx`
- Create: `src/features/books/desk/flatplan.tsx`
- Delete: `src/features/books/editor/book-fields.tsx` e `src/features/books/editor/section-rail.tsx`
- Keep: `BookDocumentPicker` (`book-chapters.tsx`), usado no diálogo do "+"
- Test: `tests/features/books/desk-flatplan.test.tsx` (substitui `book-desk.test.tsx`)

**Interfaces:**
- Consumes: `useBookSave` (Task 6); `addChapter`, `removeChapter`, `reorderChapters`, `sectionTitle`, `listCategories` (o mesmo que o `BookFields` usa hoje) e `useBookActions`.
- Produces:
  - `CatalogCard({ book, onSaveState, blockers, onDelete })`:
    - ficha em texto: "Sobrenome, Nome. *Título* / Nome. — blklight.dev, ANO.";
    - categoria (select inline), tags (até 5; chips + campo), face (três botões), endereço `blklight.dev/<user>/livros/<slug>` com slug editável inline (regex `^[a-z0-9-]+$`, máx. 100; erro 409 mostrado inline);
    - lista "Falta para publicar" e "Apagar livro" no fim (com confirmação, via `AlertDialog`);
    - o sobrenome é a última palavra de `displayName`; sem `displayName`, usa `username`.
  - `Flatplan({ book, run, onOpen, onAdd, onAddPublished, onRemove })`:
    - miniaturas de 112×144 por seção na ordem, com `Reorder.Group axis="x"`;
    - Alt+← / Alt+→ na miniatura focada move a seção;
    - separadores calculados: antes do primeiro capítulo e depois do último;
    - vazia apagada, sumário marcado "automático";
    - "+" no fim abre um `DropdownMenu` com `side="bottom"` (tipos; sumário só se não existir; "capítulo de um texto publicado…");
    - remover pelo botão × na miniatura, com confirmação.
  - `export function sectionBands(sections: BookSection[]): ("front" | "body" | "back")[]`, função pura em `flatplan.tsx`.

- [ ] **Step 1: testes que falham:**
  - `sectionBands` com kinds `[dedication, toc, chapter, epigraph, chapter, about]` dá `[front, front, body, body, body, back]`;
  - no `Flatplan`, focar a miniatura "Sumário" e apertar Alt+→ duas vezes chama `reorderChapters` com a ordem esperada, como no teste atual de "Descer Sumário";
  - depois de remover o sumário (o fixture sem toc), o menu "+" contém "Sumário"; com toc, não contém;
  - `CatalogCard` mostra "Ribeiro, Ana." para `displayName: "Ana Ribeiro"`;
  - trocar a face para "Mono" chama `updateBook` com `{ face: "mono" }`;
  - slug `"Com Espaço"` mostra o erro e não chama `updateBook`.
- [ ] **Step 2:** Rodar e confirmar que FALHAM.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** Testes passam. Commit: `feat(books): catalog card and page flatplan`.

### Task 8: Mesa: montagem da página e escrita em tela cheia

**Files:**
- Rewrite: `src/app/editar/livro/[id]/page.tsx`
- Create: `src/features/books/desk/section-writer.tsx` (absorve `section-editor.tsx`, que é apagado)
- Modify: `src/i18n/messages/*.json`:
  - `bookEditor`: remover as chaves órfãs de rail e coverStudio;
  - adicionar desk, jacket, catalog, flatplan e writer;
  - `cover`: modelos e opções.
- Test: `tests/features/books/desk-writer.test.tsx`

**Interfaces:**
- Consumes: Tasks 5, 6 e 7.
- Produces:
  - **Página da mesa:** barra (← Escrever · estado · salvo | Prévia | Publicar), com o bloqueio em texto abaixo. Depois a grade `JacketEditor` + `CoverControls` | `CatalogCard`, e então o `Flatplan`.
  - **`?secao=<id>`:** com esse parâmetro, renderiza `SectionWriter` em tela cheia no lugar da mesa, trocado com `router.push`, então o voltar do navegador volta para a mesa.
  - **`SectionWriter({ book, section, index, total, onSaveState })`:**
    - barra "← Mesa · Capítulo N de M · Salvo" e anterior/próximo, que trocam `?secao`;
    - folha com `bt-flow font-book` e `data-face={book.face}`, textura de papel e largura da página do leitor, crescendo para baixo;
    - `useDocumentTiptap({ variant: "book" })`;
    - `EditorBubbleMenu variant="book"` e `EditorBlockMenu groups={BOOK_INSERT_GROUPS}`;
    - autosave e flush ao desmontar, como o `OwnText` atual;
    - capítulo ligado a texto publicado usa o `LinkedChapter` atual no visual da folha.

- [ ] **Step 1: testes que falham:**
  - com `?secao=s2` (mock de `useSearchParams`), aparece o título editável da seção e o link "← Mesa";
  - digitar no título e clicar "Próximo" chama `updateChapter(…, "s2", { title: … })` antes da troca (a ordem das chamadas do mock confirma);
  - no slash do writer não há "Bloco de código".
- [ ] **Step 2:** Rodar e confirmar que FALHAM.
- [ ] **Step 3:** Implementar e apagar `section-editor.tsx`. Typecheck, lint e testes limpos; nenhuma chave i18n sobrando (verificar com `grep`).
- [ ] **Step 4:** Commit: `feat(books): production-table desk with full-screen writing`.

### Task 9: Verificação no navegador, docs e memórias

**Files:**
- Modify: `docs/PENDENCIAS.md` (seção Livros: mesa de produção, capas por modelo, face e pendências restantes)
- Modify: as memórias `book-sections-model.md` e `book-reader-direction.md` (só um ponteiro curto para a nova mesa e a capa por modelo)

- [ ] **Step 1:** No Playwright, como `feed_ana`, num livro novo:
  1. editar o título na capa e a sinopse na contracapa;
  2. passar pelos quatro modelos, pelo simples com `#ffffff` e com `#111111`, e pela imagem;
  3. sortear a estampa;
  4. trocar a face para sans;
  5. adicionar dedicatória, capítulo e agradecimentos pelo "+";
  6. mover o sumário pelo teclado e arrastando;
  7. escrever com divisória, ir ao próximo e voltar;
  8. abrir a prévia: capa, páginas, contracapa no fim, face sans;
  9. conferir a lombada na estante.

  Repetir no escuro e a 390 px. Console sem erros.
- [ ] **Step 2:** Conferir o livro antigo `mry8x61vzjj3r4ybni38x2ej`: a capa migrada desenha.
- [ ] **Step 3:** Atualizar os docs e as memórias. Commit: `docs: book desk redesign status`.
