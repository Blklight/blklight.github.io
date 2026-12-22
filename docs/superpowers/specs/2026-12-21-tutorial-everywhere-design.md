# Pendências do tutorial: nível no card, desmarcar "feito", exercícios no dossiê e no Caderno

## Context

O tutorial v1 está em `main`: texto e exercícios (quiz e prática) lado a lado na página pública. Ficaram de fora três coisas:

- o card não diz o nível do tutorial;
- "Marcar como feito" não tem volta;
- no dossiê e no Caderno o tutorial abre, mas os blocos de exercício somem. `PracticeBlock` não renderiza nada sem `PracticeContext`, e só a página pública o fornece.

Resultado esperado: quem escolhe um tutorial vê o nível antes de abrir, corrige um clique errado e pratica sem sair da trilha ou do Caderno.

### Decisões do dono (2026-12-21)

| Ponto | Escolha | Descartado |
|---|---|---|
| Nível | Calculado dos exercícios, em faixa ("Iniciante a avançado"). Sem exercícios, sem nível | Autor escolher; calcular com troca pelo autor |
| Desfazer | Só a prática | Também o quiz |
| Dossiê | Ao lado, meio a meio; índice e anotações somem até fechar; no celular cobre a tela | Coluna das anotações; link para a página pública |
| Caderno | Na mesma coluna, no lugar do texto; fechar volta ao ponto da leitura | No lugar da página do Caderno; link para a página pública |

### Escolhas minhas, para o dono conferir

- O nível aparece numa linha própria acima de autor e data, com os quadradinhos e a palavra. Na etiqueta "Tutorial" a faixa não cabe no card pequeno.
- Desmarcar apaga o registro da prática, sem histórico. O progresso do tutorial cai junto.
- Resolver exercícios não muda o "lido" da trilha, que continua contando ao abrir o documento.
- Fora desta rodada: nível na folha do dossiê, filtro do feed por nível, refazer quiz já resolvido, tutorial como avaliação.

## Desenho

```
Card                      Dossiê, exercícios abertos       Caderno, exercícios abertos
┌─────────────┐           ┌─ papel ──┐ ┌ EXERCÍCIOS × ┐    ┌ página ──┐ ┌ EXERCÍCIOS × ┐
│ TUTORIAL    │           │ teoria   │ │ 2/5 Prática  │    │ minhas   │ │ (sobre o     │
│ Título      │           │ [bloco]  │ │ ...          │    │ notas    │ │  texto)      │
│ ■■■ Inic. a │           │          │ │ Feito        │    │          │ │              │
│     avançado│           │          │ │ Desmarcar    │    │          │ │              │
│ autor · data│           └──────────┘ └──────────────┘    └──────────┘ └──────────────┘
└─────────────┘           (sem índice e sem notas)
```

## Execução

Branch `feat/tutorial-everywhere` nos dois repositórios, a partir de `main` atualizada. A API local está em `feat/project-sheet`, já mergeada, e a `main` local dela está atrasada: atualizar antes. Um commit por etapa. Push, PR e merge só a pedido. **Sem migração de banco.**

### 0. Registro
Este desenho em `docs/superpowers/specs/2026-12-21-tutorial-everywhere-design.md`.

### 1. API (`../blklight-api`)
- **Nível:** em `tutorial-exercises.service.ts`, `getExerciseLevels(documentIds)`. Uma consulta só devolve os níveis distintos por documento, contando apenas `quiz` e `practice`.
- `DocumentCard` ganha `exerciseLevels: string[]` (vazio sem exercícios), preenchido nos quatro lugares que montam cards: `runDocumentFeed` e o feed do autor (`documents.read.service.ts`), `bookmarks.service.ts` e `follows.service.ts`. Acrescentar a `DOCUMENT_CARD_SCHEMA`; sem isso o Fastify descarta o campo. Conferir os schemas das rotas de favoritos e de seguidos.
- **Desmarcar:** `DELETE /exercises/:id/submission`, com login e o mesmo limite do envio.
  - Apaga só o registro de quem pede.
  - Sem registro, também responde sucesso.
  - Quiz ou código responde 400; exercício que a pessoa não pode ler responde 404 (`readableBy`).
- Testes em `tests/integration/tutorial-exercises.test.ts`: desmarcar, repetir, quiz recusado, rascunho alheio, registro de outra pessoa intacto, níveis no feed. Atualizar `API_REFERENCE.md`.

### 2. Nível no card
- `exerciseLevels?: ExerciseLevel[]` em `src/types/api/documents.ts`; rodar `bun run gen:api`.
- `LevelRange` em `src/components/tutorial/exercise-level.tsx`: preenche os quadradinhos do menor ao maior nível e reusa `levels.*` e `levelRange`. `PracticeBlock` passa a usá-lo no lugar da lógica própria.
- `CardMeta` (`feed/cards/parts.tsx`) mostra a linha acima do autor, o que cobre quase todos os modelos. `postal-card.tsx` e `ficha-card.tsx` não usam `CardMeta`: entram à mão.
- A prévia da publicação passa os níveis dos exercícios do tutorial, para o autor ver o card real.
- Exemplos com um nível e com faixa em `/lab/cards`.

### 3. Desmarcar
- `clearAnswer` em `features/tutorial/api.ts` e `useClearAnswer` em `queries.ts`: põe `solved: false` no cache e refaz a consulta.
- `practice-exercise.tsx`: com a prática feita, botão discreto "Desmarcar" abaixo de "Próximo exercício". Depois do clique, o foco vai para "Marcar como feito". Falha mostra o erro que já existe.
- `onClear` passa por `ExercisesPanel` e `ExerciseSheet`; `/lab/tutorial` simula com dados fixos.

### 4. Base comum para os três leitores
Só reorganização; a página pública não muda.
- `useExercisesColumn(exercises)`, extraído de `tutorial-reader.tsx`: exercício atual, abrir e fechar, `Esc`, volta do foco e manutenção do ponto de leitura.
- `useTutorialExercises(documentId, path, exercises)`, extraído de `tutorial-document.tsx`: lista com progresso, envio, desmarcar e link de login.
- A regra "sem bloco no texto, o de todos aparece no fim", hoje em `[username]/[slug]/page.tsx`, vira função usada nos três lugares.

### 5. Dossiê
- `OpenDocument` usa os hooks quando o documento é tutorial com exercícios.
- `DossierFocus` ganha um espaço à direita, onde o painel entra por portal. Com ele aberto, a grade vira `repeat(2, minmax(0, 48rem))`, como em `ArticleReader`, e as anotações se escondem sem desmontar.
- `Dossier` recebe o estado aberto: guarda o índice (`DossierDock` em `away`) e deixa o `Esc` para os exercícios. O primeiro `Esc` fecha os exercícios; o segundo volta à pasta.
- `DossierFocus` tem `z-10`, que prenderia o painel do celular atrás da navbar: subir a camada enquanto aberto.
- Visitante sem login volta à trilha, no mesmo documento (`?doc=`), depois de entrar.
- `dossier.tsx` tem 481 de 500 linhas: extrair antes, se passar.

### 6. Caderno
- `side-reader.tsx`: o painel cobre a coluna inteira, sobre o texto, que fica montado e `inert`. Assim a rolagem se mantém; com `display: none` ela se perderia.
- `Esc` fecha só os exercícios, não a leitura.

### 7. Fechamento
Textos em `pt-br`, `en-us` e `es-419`. Em `docs/PENDENCIAS.md`, fechar as três pendências e registrar o que ficou fora. Atualizar a memória.

## Riscos

- **Anotações já feitas em tutoriais dentro de trilhas:** o texto do papel passa a incluir os blocos, o que muda o contexto usado para achar o trecho. Conferir com uma anotação criada antes da mudança.
- **Altura dos cards:** a linha nova aumenta os cards de tutorial. Conferir no feed e em `/lab/cards`.

## Verificação

- **Front:** `bun run typecheck`, `lint`, `test`, `build`. Testes novos por papéis/aria: faixa de nível, desmarcar com foco e com falha, `Esc` em duas etapas no dossiê, exercícios abrindo e fechando no Caderno.
- **API:** `npx tsc --noEmit` e `npm test`.
- **Navegador**, com as contas de `.dev-accounts.md` e `/feed_bruno/teste-exercicios-ao-lado-do-texto`:
  1. feed e prévia da publicação mostram o nível; artigo e projeto não mudam;
  2. marcar, desmarcar e recarregar: o progresso acompanha;
  3. na trilha: abrir, resolver, fechar no mesmo ponto; índice e anotações voltam; anotação antiga no lugar;
  4. no Caderno: abrir, resolver, fechar no mesmo ponto; a página de notas continua editável;
  5. progresso igual nos três lugares;
  6. visitante numa trilha pública vai ao login e volta ao documento;
  7. 320px, 390px e 1440px; claro, escuro e livro; página pública do tutorial igual à atual.
