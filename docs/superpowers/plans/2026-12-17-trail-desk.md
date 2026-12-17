# Plano: mesa da trilha

**Objetivo:** trocar o editor de três colunas por uma mesa com capa ao vivo e folhas por aba.

**Spec:** `docs/superpowers/specs/2026-12-17-trail-desk-design.md`

**Arquitetura:** a mesa é um componente controlado (`TrailDesk`): recebe a trilha e um objeto `DeskActions`. No lab, as ações mexem em estado local; em `/edit/trail/[id]`, chamam a API. O protótipo aprovado é, então, a própria tela.

**Execução:** na mesma sessão, uma tarefa por vez, um commit por tarefa. **Parada obrigatória depois da tarefa 1:** o dono aprova o visual antes da API.

## Regras gerais

- Nada de `Panel` ou `PageHeader`. Sem pasta 3D na mesa. Sem rolagem lateral nas faixas.
- Textos em pt-br, en-us e es-419, no namespace `trailDesk`.
- Arquivos até 500 linhas. `src/components/ui/` não é editado.
- O leitor nunca vê título ou conteúdo de texto não publicado.
- Selos: `required` (danger), `deliver` (warn), `reviewed` (ok), `optional` (neutral).

## Pontos de atenção (cada um com teste na tarefa indicada)

1. Reordenar com documento despublicado ou apagado na trilha (tarefa 2).
2. Mover pelo teclado na ponta de uma aba, com aba vizinha vazia (tarefa 1).
3. Rascunho publicado em outra janela: a mesa atualiza ao voltar (tarefa 4).
4. Título apagado na ficha: nada é salvo e a capa não fica vazia (tarefa 4).
5. Arrastes rápidos em sequência: a resposta antiga não desfaz o arraste novo (tarefa 4).

## Tarefa 1: protótipo em `/lab/trail-desk`

**Arquivos:**
- `src/features/dossier/desk/types.ts`: `TrailStamp`, `DeskDocument`, `NewDraft`, `DeskActions`.
- `desk/trail-desk.tsx`: barra, confirmações e montagem.
- `desk/trail-card.tsx`: capa em escala e ficha.
- `desk/sheet-strips.tsx`: faixas, folhas, arraste e teclado. `desk/strip-label.tsx`: nome, cor, mover e remover aba.
- `desk/sheet-panel.tsx`: introdução, selo, aba, mover, tirar.
- `desk/add-sheets.tsx`: escrever novo ou escolher existentes.
- `src/app/lab/trail-desk/`: página com três trilhas (vazia, em andamento, 12 folhas).
- `trail-order.ts`: `stepItem(groups, id, by: -1 | 1)`, que passa para a aba vizinha nas pontas e não muda nada no começo e no fim da trilha.
- `TrailFull`: `items[].stamp?` e `items[].document.status?`.

**Testes:** `tests/dossier/trail-order.test.ts` (`stepItem`) e `tests/dossier/trail-desk.test.tsx` (adicionar dos dois jeitos, mover por teclado e painel, o que falta para publicar, folhas que ficam de fora na confirmação).

**Pronto quando:** testes, lint e typecheck passam, e as capturas a 390 e 1440px nos três temas estão boas.

## Tarefa 2: API (`blklight-api`, branch `feat/trail-desk`)

- Migração: `trail_items.stamp text` nulo; zod com os quatro valores em `addItemSchema` e `updateItemSchema`.
- `loadTrail` ganha `includeUnpublished`: verdadeiro em `getOwnTrail`, falso na rota pública. Itens trazem `stamp` e `document.status`.
- `addItem` aceita rascunho do próprio autor; documento alheio ou apagado continua recusado.
- `reorderItems` exige todos os itens de documentos não apagados; os de apagados vão para o fim.
- `unpublishTrail(authorId, id)` e `PATCH /:id/unpublish`. `publishTrail` exige um documento publicado.
- `GET /documents/me` aceita `q` (até 100 caracteres, título, sem diferenciar maiúsculas).

**Testes** (`tests/integration/trails.test.ts`): rascunho aparece só para o autor; rascunho alheio é recusado; reordenar com despublicado e com apagado; publicar só com rascunhos falha; despublicar mantém o progresso; selo inválido é recusado; `q` filtra.

## Tarefa 3: peças comuns saem das faturas

- `PRIMARY`, `CTA`, `EYEBROW`, `PrimaryArrow`, `ActionStatus`, `useActionStatus` e `usePrimaryEnter` vão para `src/components/page-actions.tsx`. Os usos são atualizados, sem reexportar.

**Pronto quando:** nada em `dossier`, `books` ou `contracts` importa essas peças de `features/invoices`.

## Tarefa 4: mesa ligada à API

- `desk/use-desk-actions.ts`: `DeskActions` sobre `api.ts`, com os movimentos em fila, como no `Flatplan` do livro.
- `/edit/trail/[id]` usa `TrailDesk`; a trilha é recarregada ao voltar para a janela.
- `/write`: "Nova trilha" pede o título antes de criar.
- Publicar, despublicar e apagar.
- A prévia e o `trailToView` usam só itens publicados.

**Testes:** fila de movimentos, título vazio, prévia sem rascunhos.

## Tarefa 5: selos na leitura e limpeza

- `TrailReader` passa `stampOf` com o texto traduzido.
- Saem `document-picker`, `trail-index-editor`, `trail-fields` e as chaves de texto sem uso.
- `docs/DOSSIE-PLANO.md` e `docs/PENDENCIAS.md` atualizados.
- Verificação no navegador descrita na spec, com conta real.
