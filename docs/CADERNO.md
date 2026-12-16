# Caderno: decisões e estado

Branch `feat/notebook` no front e na API. Atualizado em 2026-12-16. O que falta e o que não foi conferido fica em `docs/PENDENCIAS.md`, nas seções "Caderno".

O Caderno (`/notebook`) é o espaço privado de estudo de cada pessoa. Ele junta quatro referências: a árvore de páginas do Notion, as ligações do Obsidian, as células do Jupyter e as fontes do un.ms/research.

## Decisões do dono

- Cada página é um documento privado do tipo `page`, no mesmo editor dos artigos. Nunca é publicada e não aparece no feed, no perfil nem em `/[usuario]/[slug]`.
- Código não é executado. O resultado é colado na saída do bloco.
- A árvore usa o visual do sumário do dossiê, a subpágina é um cartão e os blocos que não são texto viram células.
- É um app da plataforma (`notebook`, aberto): cada pessoa ativa no onboarding ou em `/account/apps`. Desativar esconde o Caderno e guarda as páginas.
- As gavetas laterais abrem só pelas abas na borda da tela.

## Modelo (API, `src/features/notebook`, migrações `0050` a `0052`)

- `notebook_pages`: uma linha por página, com `parent_id`, `position` e `archived_at`. O dono é o autor do documento.
- `document_links`: as ligações `[[ ]]`, refeitas a cada salvamento do texto. Só valem entre páginas do mesmo autor.
- O conteúdo salva por `PATCH /documents/:id`. O caderno manda `baseUpdatedAt`, e a API responde 409 se a página mudou desde então. O editor junta no fim os blocos que faltam e salva de novo.

Sem o app ativo, todas as rotas abaixo respondem 403 `APP_NOT_ACTIVE`. A migração `0052` cria o app e o ativa para quem já tem páginas.

| Rota em `/api/v1/notebook` | Para quê |
|---|---|
| `GET /tree`, `POST /pages`, `PATCH /pages/:id/move`, `PATCH /pages/:id/archive` | Árvore |
| `GET /archived`, `PATCH /pages/:id/restore` | Páginas arquivadas |
| `GET /links`, `GET /pages/:id/backlinks` | Grafo e aba Ligações |
| `POST /pages/:id/sources` | Guardar um trecho, com comentário opcional |
| `GET /reading` | Notas de leitura, por documento |
| `GET /documents/:id` | Endereço atual de um documento citado |
| `GET /search?q=` | Busca no título e no texto, sem acento |

## Front (`src/features/notebook`, `src/components/notebook`)

- **Acesso:** `GatedPage` no layout mostra como ativar o app. Sem ele, o menu, a barra de comandos e o "Enviar ao caderno" não aparecem.
- **Nós do editor que só o caderno tem:** `subpage`, `note`, `source`, `pageLink`. O bloco de código ganha os atributos `output` e `outputImage`. Os artigos não conhecem nenhum deles.
- **O que o texto guarda:** subpágina e ligação guardam só o id, e o título vem da árvore. A fonte guarda uma cópia do título e do trecho, e acha o documento pelo id.
- **Teclado:** `Esc` seleciona a célula, `↑`/`↓` andam, `Enter` entra, `Alt+↑/↓` move, `Ctrl+Enter` abre a saída do código, `/` insere um bloco e `[[` liga a uma página.
- **Trocar de página:** a casca (`NotebookShell`) fica em `src/app/notebook/(pages)/layout.tsx`, e não nas páginas, para não ser recriada a cada troca. A página anterior continua no papel até a próxima carregar. O texto novo entra com um fade curto, só de opacidade, porque as células medem a própria posição ao montar.
- **Tipografia e largura:** a tipografia é uma preferência do aparelho (`use-notebook-font.ts`, localStorage) e vale para o caderno todo. A página tem 48rem, como a de um artigo.
- **Arquivadas** (`/notebook/archived`): uma linha por arquivamento. Restaurar traz a página e as que saíram junto com ela, no fim da lista de onde estava, ou no topo se a página de cima também estiver arquivada. "Excluir" apaga do banco a página e as que saíram junto, sem volta; só uma página arquivada pode ser excluída. Uma página de dentro arquivada antes, à parte, continua arquivada. As imagens enviadas ficam no armazenamento, porque outro documento pode usá-las.
- **Toque:** numa tela de toque, cada linha da árvore tem um menu `⋯` (`page-menu.tsx`) com o que o mouse faz ao passar, clicar duas vezes e arrastar.
- **Caderno de exemplo** (`example.ts`, textos em `example-texts.ts`): o caderno vazio oferece quatro páginas que ensinam a ferramenta, no idioma da interface. São páginas comuns, criadas só quando a pessoa pede.
- **Virar artigo** (`to-article.ts`) cria um rascunho com uma cópia da página, que continua privada:
  - nota e fonte viram citação, e a fonte leva o link do documento;
  - a saída do código vira bloco de código e imagem;
  - ligação vira texto simples;
  - subpágina sai, porque o leitor não poderia abri-la.

Um nó novo do caderno precisa entrar em `to-article.ts` e, se guardar texto em atributos, em `WRITTEN` de `notebook.search.ts` na API.

## Fora da primeira versão

Compartilhar páginas, bancos de dados do Notion, modelos, uso offline, exportar e executar código. As tabelas antigas `canvas`, `notes`, `journals` e `highlights` da API não são usadas.

"Páginas relacionadas" pelo `/memory/related` também ficou fora: mandaria o texto de páginas privadas ao Gemini. O dono deixou para o futuro (2026-12-16).
