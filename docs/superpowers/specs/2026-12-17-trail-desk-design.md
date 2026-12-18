# Mesa da trilha: capa ao vivo e folhas por aba

Data: 2026-12-17. Branch: `feat/trail-desk`, no front (a partir de `feat/dossier-paging`, PR #62) e na API. Substitui o editor de três colunas em `/edit/trail/[id]`.

**Estado:** aprovado e feito em 2026-12-18. O dono pediu também a lombada e a contracapa na mesa.

## Intenção

O dono acha a criação de trilhas simples demais e ainda com a estrutura das faturas. Hoje ela é um formulário ao lado de uma lista: a pasta só aparece na prévia, só entram documentos já publicados e faltam ações básicas.

A mesa nova mostra a trilha inteira: a capa como ela sai na estante e as folhas nas abas, na ordem de leitura. É irmã da mesa do livro (`src/features/books/desk/`).

## Metas

- Ver capa, abas e todas as folhas sem sair da tela.
- Começar dos dois jeitos: com textos prontos ou com o plano do estudo, escrevendo depois.
- Reorganizar arrastando, e também pelo teclado e no toque.
- Ter o ciclo completo: criar, publicar, despublicar e apagar.

## Fora do escopo

- Mudanças na leitura, além de mostrar o selo.
- Documentos de outros autores na trilha.
- Capa personalizada, com imagem ou cor própria.
- Trilha a partir de um modelo pronto.

## Anti-metas (falha mesmo funcionando)

- Parecer formulário de fatura: nada de `Panel` ou `PageHeader`.
- Abas como navegação da tela.
- Pasta 3D na mesa. O 3D fica na prévia e na leitura.
- O leitor ver título ou conteúdo de um texto não publicado.

## Abordagens consideradas

1. **Mesa com capa e folhas (escolhida pelo dono em 2026-12-17).** A trilha inteira à vista. Pede uma tela nova.
2. **Editar dentro da pasta aberta.** Igual ao que o leitor vê, mas mostra uma folha por vez: ruim para organizar 12 documentos.
3. **Manter as três colunas e trocar o visual.** Mais barato, mas continua um formulário.

## A tela

```
← Voltar   Rascunho · Salvo               [Prévia] [Publicar →]
───────────────────────────────────────────────────────────────
┌ capa ────────┐   Título ______________________________
│              │   Código  TRL-004     Categoria  React ▾
│  TRL-004     │   Descrição ___________________________
│  React do    │
│  zero        │   Falta para publicar: categoria
└──────────────┘   2 folhas a escrever         Apagar trilha

▌01 Fundamentos ⋯          ▌02 Estado ⋯              + Nova aba
┌──────┐ ┌──────┐ ┌╌╌╌╌┐   ┌──────┐ ┌╌╌╌╌╌╌┐ ┌╌╌╌╌┐
│ 01   │ │ 02   │ ╎ +  ╎   │ 03   │ ╎ 04   ╎ ╎ +  ╎
│ Node │ │ JSX  │ ╎    ╎   │ State│ ╎ a es-╎ ╎    ╎
│ ◉    │ │      │ ╎    ╎   │      │ ╎ crever ╎    ╎
└──────┘ └──────┘ └╌╌╌╌┘   └──────┘ └╌╌╌╌╌╌┘ └╌╌╌╌┘
```

- **Topo:** voltar, estado, salvamento, Prévia e a ação principal (Publicar, ou Ver trilha). Publicada, ganha Despublicar.
- **Capa:** o `DossierCover` real, em escala, atualizado enquanto o autor digita.
- **Ficha:** campos no papel, salvos sozinhos como hoje. Mostra o que falta para publicar.
- **Folhas:** uma faixa por aba, com a cor dela. As faixas quebram linha e nunca rolam de lado. Cada folha traz número, título, tipo, selo e um sinal de que há introdução. Folha não publicada fica tracejada, com "a escrever".
- **Sem aba:** aparece como última faixa só quando há folhas soltas.
- **Celular:** capa, ficha e uma faixa por linha, com duas folhas lado a lado.

## Comportamento

**Adicionar ("+" no fim de cada faixa)**, sempre naquela aba:
- **Escrever novo:** título e tipo (artigo já marcado). Cria um rascunho de verdade e a folha aparece na hora. O autor continua na mesa.
- **Usar existentes:** busca por título entre os documentos do autor, publicados ou rascunhos, com seleção de vários de uma vez.

**Abrir uma folha** mostra um painel lateral (embaixo, no celular) com introdução, selo, aba, "Escrever" ou "Editar documento" e "Tirar da trilha". Tirar nunca apaga o documento.

**Mover:** arrastar dentro da aba ou entre abas. `Alt+←/→` move a folha na ordem de leitura e passa para a aba vizinha nas pontas. No toque, o painel tem "Aba", "Antes" e "Depois".

**Abas:** clicar no nome edita nome e cor; o menu move ou remove. As folhas de uma aba removida ficam sem aba, como hoje.

**Selos:** lista fechada, traduzida nos três idiomas e mostrada com o `DossierStamp`:

| Valor | Texto | Tom |
|---|---|---|
| `required` | Leitura obrigatória | danger |
| `deliver` | Entregar | warn |
| `reviewed` | Revisado | ok |
| `optional` | Opcional | neutral |

"Lido" continua sendo do leitor; o autor não escolhe.

**Criar:** "Nova trilha" em `/write` pede o título antes. Cancelar não deixa rascunho para trás.

**Publicar:** exige categoria e ao menos um documento publicado. Com folhas a escrever, a confirmação lista quais ficam de fora; cada uma entra na trilha sozinha quando for publicada.

**Despublicar:** volta a rascunho e some da estante e do endereço público. Progresso e anotações dos leitores ficam guardados.

**Apagar:** com confirmação; os documentos continuam existindo.

**Erro ao salvar:** a mesa volta ao estado do servidor e mostra a mensagem.

## API (`blklight-api`)

- `GET /trails/:id` (autor) devolve também itens com documento não publicado, com `document.status`. Documento apagado continua fora. A rota pública não muda: só publicados.
- `POST /trails/:id/items` aceita rascunho do próprio autor.
- `trail_items.stamp`: texto opcional, com os quatro valores acima. É a única migração.
- `PATCH /trails/:id/unpublish`, no padrão de livros.
- `PATCH /trails/:id/publish` passa a exigir um documento **publicado**; hoje basta haver um item.
- `GET /documents/me` ganha `q` (título), para a busca não parar em 50.
- **Defeito que isto corrige:** hoje, se um documento da trilha é despublicado, ele some do editor, mas a API exige todos os itens ao reordenar. O autor não consegue mais mover nada. Com os não publicados visíveis, a ordem volta a bater. Itens de documentos apagados precisam ficar fora dessa exigência.

## Front

- `src/features/dossier/desk/`: capa com ficha, faixas de folhas, painel da folha e diálogo de adicionar. Substitui `document-picker`, `trail-index-editor` e `trail-fields`; `trail-order.ts` continua.
- A prévia e o `trailToView` usam só itens publicados, para mostrar o que o leitor verá.
- O selo chega à leitura pelo `stampOf` do `StudyDossier`, que hoje só o lab usa.
- **Peças das faturas:** `PRIMARY`, `CTA`, `PrimaryArrow`, `ActionStatus`, `useActionStatus` e `usePrimaryEnter` mudam para uma pasta comum, e os usos atuais são atualizados. Sem mudança visual em faturas, contratos e livros.
- Textos novos em pt-br, en-us e es-419.

## Ordem de entrega

1. **Protótipo no lab** (`/lab/trail-desk`) com dados de exemplo: trilha vazia, em andamento e com 12 folhas. O dono aprova o visual aqui, antes da API.
2. API, com testes de integração em `tests/integration/trails.test.ts`.
3. Peças comuns saem de faturas.
4. Mesa ligada à API, criação com título, publicar, despublicar e apagar.
5. Selos na leitura, remoção do editor antigo e docs.

## Verificação

- API: outro usuário não vê nem adiciona rascunho alheio; a rota pública nunca traz não publicados; reordenar funciona com documento despublicado e com apagado.
- Front: testes de mover (arraste, teclado e painel), de adicionar dos dois jeitos e do que falta para publicar.
- Navegador, com conta real: criar pelo plano e pelos prontos, publicar, ler, despublicar e apagar; 390 e 1440px; temas claro, escuro e livro.

## Decisões minhas, para o dono conferir

- A mesa aceita os dois começos, com o mesmo peso.
- Folha "a escrever" é um rascunho de verdade. Ganha o editor de sempre, mas aparece também entre os documentos do autor. A alternativa, guardar só um título na trilha, pediria converter depois.
- Selos em lista fechada, e não texto livre, para saírem traduzidos.
- "Despublicar" guarda o progresso dos leitores.
