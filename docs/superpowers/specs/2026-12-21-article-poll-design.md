# Enquete dentro de um artigo

## Context

As pendências do tutorial estão fechadas (API #34, front #69). Das funcionalidades grandes na fila, o dono pediu a mais tranquila: a enquete num artigo.

Hoje o leitor de um artigo só pode curtir, salvar e compartilhar. Com a enquete, o autor põe uma pergunta com opções no meio do texto, o leitor vota ali mesmo e vê o resultado.

### Decisões do dono (2026-12-21)

| Ponto | Escolha |
|---|---|
| Resultado | Só depois de votar. Antes, o leitor vê as opções e o total de votos. O autor sempre vê |
| Mudar voto | Pode; vale o último |
| Quantas opções marcar | "Depende do tipo de enquete": o autor escolhe em cada uma entre **uma opção** (padrão) e **várias** |
| Encerrar | À mão, pelo autor. Encerrada, ninguém vota e todos veem o resultado. Pode reabrir |

### Escolhas minhas, para o dono conferir

- **Sem instalar o componente do Cult UI.** O `choice-poll` tem 776 linhas, pede uma dependência do Radix e não usa rádio nem checkbox de verdade. O projeto já tem o `Questionnaire`, usado no quiz. A enquete usa a mesma base e fica com a cara da casa.
- **Votar pede login**, como curtir. O visitante vê a enquete e o total; o botão leva ao login e volta ao artigo.
- **Voto anônimo:** o autor vê só os números, nunca quem votou.
- **Só em artigos** nesta versão. O artigo aberto numa trilha ou no Caderno também mostra a enquete e aceita voto.
- **De 2 a 8 opções**; um artigo pode ter várias enquetes.
- **Com várias opções**, a porcentagem é sobre o número de pessoas e pode somar mais de 100%. O bloco avisa: "Marque quantas quiser".
- **Editar depois de receber votos:** o autor pode, mas o bloco avisa que há votos. Tirar uma opção descarta os votos dela; mudar o texto de uma opção mantém os votos.
- **Fora desta versão:** data de término, imagem nas opções, opção "outro" com texto livre, enquete no card do feed, votação de novidades.

## Desenho

```
Antes de votar                 Depois de votar                No editor
┌ ENQUETE ───────────────┐     ┌ ENQUETE ───────────────┐     ┌ ENQUETE ─────────────── × ┐
│ Qual você usa mais?    │     │ Qual você usa mais?    │     │ [Qual você usa mais?    ] │
│ ┌───┬────────────────┐ │     │ A React      62% ██████│     │ A [React            ]  × │
│ │ A │ React          │ │     │   ✓ seu voto           │     │ B [Vue              ]  × │
│ │ B │ Vue            │ │     │ B Vue        38% ███   │     │ + Opção                   │
│ └───┴────────────────┘ │     │                        │     │ (•) Uma  ( ) Várias       │
│ [Votar →]    21 votos  │     │ Mudar voto   21 votos  │     │ 21 votos      [Encerrar]  │
└────────────────────────┘     └────────────────────────┘     └───────────────────────────┘
```

A pergunta e as opções ficam no texto do artigo, como os outros blocos. Os votos ficam numa tabela à parte.

## Execução

Branch `feat/article-poll` nos dois repositórios, a partir da `main`. Um commit por etapa. Push, PR e merge só a pedido.

### 0. Registro
Este desenho em `docs/superpowers/specs/2026-12-21-article-poll-design.md`.

### 1. API (`../blklight-api`), pasta nova `src/features/polls/`
- **Tabela `poll_votes`** (migração 0056, só cria tabela): documento, id da enquete, perfil, ids das opções e datas. Única por documento + enquete + perfil.
- **`GET /documents/:id/polls`**, login opcional. Para cada enquete do texto: total de pessoas, meu voto, encerrada ou não e contagem por opção. A contagem vem `null` para quem não votou, a não ser que seja o autor ou a enquete esteja encerrada. O número escondido nunca sai da API.
- **`PUT /documents/:id/polls/:pollId/vote`** com `{ optionIds }`, com login e `perUserRateLimit`. Grava ou troca o voto e devolve o resultado.
  - 400: opção inexistente, nenhuma opção, mais de uma numa enquete de escolha única, enquete encerrada.
  - 404: documento que a pessoa não pode ler, ou enquete que não existe.
- As opções e o "encerrada" são lidos do `content` salvo no banco, nunca do pedido. A leitura do JSON é defensiva, porque a API não valida o `content`.
- Só contam votos em opções que ainda existem; quem votou só em opção retirada pode votar de novo.
- Acesso: `canViewAuthor` (`documents.read.service.ts`), na mesma regra de `readableBy` dos exercícios. O autor consulta também no rascunho; voto só em documento publicado.
- Registrar as rotas em `src/app.ts`; atualizar `API_REFERENCE.md`; testes em `tests/integration/polls.test.ts`.

### 2. O bloco no texto
- `src/features/polls/poll-node.ts`: nó `poll`, no molde de `exercises-node.ts`, com `id`, `question`, `options: { id, label }[]`, `multiple` e `closed`. Inclui `pollAttrs()`, leitura defensiva como `signatureAreaAttrs`.
- Copiar e colar o bloco no mesmo artigo gera id novo; sem isso, duas enquetes dividiriam os votos.
- `document-read.ts`: o nó entra em `readExtensions()` e `documentParts()` ganha `kind: "poll"`. Enquete incompleta (sem pergunta ou com menos de duas opções preenchidas) não aparece para o leitor.

### 3. No editor
- `src/components/escrever/editor/poll-in-text.tsx`: campos no próprio bloco, com adicionar e tirar opção, "Uma" ou "Várias", encerrar ou reabrir e tirar do texto. Bloco incompleto avisa que não aparece para o leitor.
- Item "Enquete" no `/` e no `+`, só para artigos: grupo novo em `editor-blocks.tsx`, passado por `document-editor.tsx` (`extensions` e `groups`) e `editor-area.tsx`.
- Encerrar vale quando o artigo é salvo, como qualquer mudança no texto. O bloco diz isso.
- `document-editor.tsx` tem 499 de 500 linhas: extrair antes a escolha de extensões e grupos por tipo.

### 4. Na leitura
- `src/features/polls/{api,queries}.ts`: `usePolls(documentId)`, uma consulta para todas as enquetes do artigo, e `useVote`. O resultado vem sempre da API, fora do cache de um minuto da página pública.
- `src/components/polls/poll-block.tsx`, sobre `Questionnaire`: rádio para uma opção, checkbox para várias. Estados: carregando, votar, votado, encerrada, visitante e falha.
- O resultado mostra número e porcentagem em texto; a barra é só reforço visual. Depois de votar, o foco vai para o resultado; "Mudar voto" devolve o foco às opções.
- Um `PollContext` fornece o documento e o caminho de volta do login aos três leitores: `[username]/[slug]/page.tsx`, `dossier/open-document.tsx` e `notebook/side-reader.tsx`. `DocumentParts` e `ClientDocumentParts` renderizam o bloco.
- O bloco leva `NOT_QUOTED` (`features/notes/anchor.ts`), para não deslocar as anotações de quem lê.
- `/lab/polls` com todos os estados em dados fixos, para o dono ver o visual.

### 5. Fechamento
Textos em `pt-br`, `en-us` e `es-419`; `bun run gen:api`; `docs/PENDENCIAS.md` com a enquete fechada e o que ficou fora; memória.

## Riscos

- **Mudar o sentido de uma opção depois dos votos:** trocar "Sim" por "Não" mantém os votos. Esta versão só avisa o autor.
- **Ordem de publicação:** a API e a migração 0056 vão antes do front.

## Verificação

- **API:** `npx tsc --noEmit`, `npm run db:migrations:check` e `npm test`. Casos: votar, trocar, escolha única e várias, contagem escondida antes do voto, encerrada, reaberta, opção retirada, rascunho e autor privado.
- **Front:** `bun run typecheck`, `lint`, `test` e `build`. Testes por papéis/aria: votar e ver o resultado, mudar voto, falha, visitante, encerrada, criar no editor, id novo ao colar.
- **Navegador**, com as contas de `.dev-accounts.md`:
  1. criar um artigo com uma enquete de cada tipo pelo `/`, publicar e abrir como leitor;
  2. votar com duas contas, mudar um voto e recarregar: os números batem;
  3. visitante vai ao login e volta ao artigo;
  4. autor encerra e salva: o leitor vê o resultado sem votar; reabrir volta ao normal;
  5. votar no mesmo artigo dentro de uma trilha e no Caderno;
  6. anotação feita antes de incluir a enquete continua no lugar;
  7. 320px, 390px e 1440px; claro, escuro e livro.
