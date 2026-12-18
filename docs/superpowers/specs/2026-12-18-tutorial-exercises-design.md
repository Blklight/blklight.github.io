# Tutoriais: documento com exercícios ao lado

## Context

Hoje artigo, tutorial e projeto são o mesmo documento: mudam a cor, o rótulo e os textos de ajuda. O dono quer que se diferenciem. O princípio adotado é que **o tipo muda o que o leitor faz**: no artigo ele lê, no tutorial pratica, no projeto observa.

São dois trabalhos. Este plano cobre o **tutorial**. O **projeto** vem depois, com desenho próprio.

### Decisões do dono (2026-12-18)

- O tutorial são duas peças: o documento (explicação e teoria) e os exercícios, que um botão abre numa coluna à direita, como a leitura lateral do Caderno.
- Nenhum código é executado por enquanto.
- Um exercício por vez, com anterior, próximo e progresso.
- Dois tipos na v1: **quiz** e **prática**.
- O autor cria os exercícios no editor, na mesma coluna, ao lado do texto.
- Projeto (depois): ficha técnica mais pranchas de largura total, com faixas de título personalizáveis (ideia de `all-new-blklight`, `project-presentation-builder`).

### Abordagens consideradas

| Abordagem | Resultado |
|---|---|
| Passos como blocos dentro do texto | Descartada pelo dono: a teoria e os exercícios são peças separadas |
| Exercícios em JSON dentro do documento | Descartada: as respostas do quiz iriam ao leitor, e a API já tem tabela própria |
| **Ampliar `tutorial_exercises` e abrir ao lado do texto** | Escolhida: reaproveita correção, tentativas e permissões |

## Desenho

```
┌────────────┐ ┌─ EXERCÍCIOS ─ × ┐
│ TUTORIAL   │ │ 2 de 5  ■■□□□   │
│ teoria...  │ │ enunciado       │
│ (rola      │ │ [código/imagem] │
│  sozinha)  │ │ ○ A  ● B  ○ C   │
│            │ │ [Responder]     │
└────────────┘ └ ‹ ant    próx › ┘
```

**Leitor**
- Botão "Praticar · N exercícios" na linha de ações e de novo no fim do texto. Sem exercícios, o tutorial lê como artigo.
- Aberta a coluna, sumário e notas de margem se escondem; os grifos ficam. Fechar devolve tudo, sem remontar o texto nem perder a rolagem.
- Abaixo de `lg` a coluna cobre a tela. `Esc` fecha e o foco volta ao botão.
- **Quiz:** pergunta, código ou imagem opcional, 2 a 6 alternativas. Errou, tenta de novo; a resposta certa nunca é enviada antes.
- **Prática:** o que fazer, código de partida opcional, "Ver resultado esperado" (texto e/ou imagem) e "Marcar como feito".
- Ordem livre: pode pular e voltar. Abre no primeiro exercício não resolvido.
- Sem login, lê tudo; responder e marcar levam a `/auth?next=…`.

**Autor**
- No tutorial, uma aba "Exercícios" se junta às abas laterais do editor (Temas, Design). Documento ainda não salvo é salvo antes; sem título, a aba avisa.
- Lista para adicionar, reordenar e excluir (com confirmação), e o formulário do exercício aberto.
- Cada exercício tem botão Salvar próprio, ativo só quando válido. Trocar ou fechar com alteração pendente pede confirmação.
- Em tutorial já publicado, a mudança vale na hora, como já acontece com o texto.

**Fora da v1:** executar código, nível do tutorial (as tags `beginner`, `intermediate` e `advanced` já existem), explicação da resposta, ligar um trecho a um exercício, exercícios dentro do dossiê e do Caderno, desmarcar "feito".

## Execução

Branch `feat/tutorial-exercises` nos dois repositórios, a partir de `main`. Um commit ao fim de cada etapa. Sem merge nem deploy sem pedido.

### 0. Registro
- Desenho acima em `docs/superpowers/specs/2026-12-18-tutorial-exercises-design.md`.
- Em `docs/PENDENCIAS.md`: direção do projeto e itens fora da v1.

### 1. Lab, com parada para o dono aprovar o visual
- **A UI do quiz não é criada do zero** (pedido do dono): parte de componentes do shadcn UI e do Cult UI. **Primeiro passo da etapa: pedir ao dono os links de instalação** e esperar por eles.
  - Antes de instalar, ler o código e conferir licença, dependências novas e se usa Radix (o projeto usa Base UI: `render` no lugar de `asChild`).
  - Instalar com `bunx shadcn@latest add <link>`, sem sobrescrever componentes de `src/components/ui/` que já existem.
  - `quiz-exercise.tsx` só adapta o componente: dados, textos do i18n, cores do tutorial e correção pela API. Se o original corrigir no navegador, essa parte sai, porque a resposta certa não chega ao leitor.
  - Avisar o dono se dois dos componentes indicados forem quase iguais.
- `/lab/tutorial` com dados fixos: leitor fechado e aberto, quiz (inicial, erro, acerto), prática e modo do autor. Link em `src/app/lab/page.dev.tsx`.
- Os componentes já nascem em `src/components/tutorial/`, recebendo dados e callbacks por props, para a etapa 3 só ligar a API:
  - `exercises-panel.tsx`: moldura, progresso, navegação;
  - `quiz-exercise.tsx` e `practice-exercise.tsx`;
  - `exercise-editor.tsx` e `exercise-list.tsx`.
- Reusar: moldura e medidas de `notebook/side-reader.tsx` e `notebook-shell.tsx`, `ClientCode` (exportar de `reader/client-code.tsx`), `typeTheme("tutorial")`, tokens claro/escuro/livro.
- **Parar aqui e mostrar ao dono antes de seguir.**

### 2. API (`src/features/tutorial-exercises`)
- **Schema:** coluna `position integer not null default 0`; `onDelete: cascade` em `exercise_submissions.exercise_id`, porque hoje excluir um exercício já respondido falha na chave estrangeira. Migração só por `npm run db:generate`.
- **Zod:**
  - tipo novo `practice`: `prompt`, `code?`, `result?`, `resultImageUrl?`;
  - quiz ganha `code?` e `imageUrl?`;
  - `code?` = `{ language, text }`;
  - `correctIndex` inteiro e dentro de `options`, validado também no PATCH depois de juntar com o que está salvo;
  - URLs só `http(s)`, textos com limite de tamanho.
- **`GET /documents/:id/exercises`:** ordena por `position, createdAt`; devolve `solved` de quem pede; o autor recebe também as respostas. A leitura pública do documento segue sem respostas.
- **`PATCH /documents/:id/exercises/reorder`:** `{ ids }`, que precisa ser exatamente o conjunto do documento. Criar põe no fim.
- **`POST /exercises/:id/submit`:**
  - `requireFeature('codeSandbox')` passa a valer só para envio do tipo `code` (hoje bloqueia também o quiz);
  - tipo do envio diferente do tipo do exercício responde 400;
  - rascunho alheio responde 404 (hoje aceita);
  - `practice` grava como resolvido.
- Atualizar `API_REFERENCE.md` e testes: visibilidade das respostas, autorização do reorder, exclusão com envios, quiz com a chave desligada.

### 3. Leitor
- `src/features/tutorial/{api,queries}.ts` com `apiClient` e TanStack Query. Corrigir `src/types/api/exercises.ts` e os schemas em `src/types/forms/books.ts`; rodar `bun run gen:api`.
- `ArticleReader` ganha a prop opcional `side`: com ela, a grade vira texto + coluna, e sumário e notas se escondem por CSS.
- `src/components/tutorial/tutorial-reader.tsx` (client) guarda aberto/atual e envolve `ArticleReader`.
- `[username]/[slug]/page.tsx` usa `TutorialReader` quando o tipo é tutorial e há quiz ou prática. Exercícios antigos do tipo `code` são ignorados.
- A lista do servidor aparece primeiro (cache de cerca de um minuto); com login, a consulta traz o progresso.

### 4. Editor
- Novo valor `exercises` em `SidePanel` (`side-panel.tsx`), com aba só para tutorial, e em `use-editor-panels.ts`.
- O `Esc` global do editor fecha painéis sem perguntar: com alteração pendente, precisa passar pela mesma confirmação.
- Painel ligado num componente próprio, `escrever/editor/exercises-aside.tsx`. `document-editor.tsx` tem 486 de 500 linhas: extrair o bloco do papel ou das abas antes de acrescentar.
- Imagens por `uploadWithToast` (`features/uploads/api.ts`).

### 5. Textos e fechamento
- Chaves em `pt-br`, `en-us` e `es-419`. Trocar em `kinds.tutorial` o "Passo a passo…" e o "Comece pelo primeiro passo…" por textos que falem da teoria e dos exercícios.
- Atualizar `docs/PENDENCIAS.md` (inclui a migração pendente de deploy) e a memória.

## Verificação

- **Front:** `bun run typecheck`, `bun run lint`, `bun run test`, `bun run build`. Testes novos por papéis/aria: abrir e fechar com foco, erro e acerto no quiz, prática marcada, visitante sem login, editor com alteração pendente.
- **API:** `npx tsc --noEmit`, `npm test`, `npm run db:migrate` no banco de desenvolvimento, `npm run db:migrations:check`.
- **Navegador**, com contas de `.dev-accounts.md`:
  1. autor cria tutorial, dois quizzes e uma prática, reordena e publica;
  2. leitor erra, acerta, marca a prática, recarrega e o progresso continua;
  3. a resposta da leitura pública e a do leitor não contêm `correctIndex`;
  4. autor exclui um exercício já respondido;
  5. visitante lê e é levado ao login ao responder;
  6. celular, claro/escuro/livro, e um artigo comum sem nenhuma mudança.
