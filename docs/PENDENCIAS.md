# Pendências

Lista única do que está aberto no front (e o que depende da API). Consolidada em 2026-12-01 a partir das notas de 19/11 (`cards-improvements`), 21/11 (`refino-ui`), 01/12 (Faturas), `UX-UI-STATUS.md` (16/11) e `NEXT_STEPS.md` (migração, 07/11). Os dois últimos viraram histórico em `docs/historico/`.

Relatórios do Impeccable: `.impeccable/critique/` e `.impeccable/audit/` (feed: auditoria 16/20, crítica 22/32).

Ordem combinada em 2026-12-01: rodada de a11y + feed (só front) → Faturas P2 → plano Dossiê/Leitura (mexe na API).

## Fundo, dashboard e Editorial (2026-12-23, branch `feat/ground-and-desk`)

- **Fundo geral:** a textura e o quadriculado da home ficam no `LayoutBase` e valem para todas as páginas. Uma página nova não pinta fundo próprio; papéis e listas usam `bg-background` por cima. A leitura, o editor e o Caderno também entraram, no lugar da mesa cinza (`.reader-desk` continua nos painéis).
- **Dashboard:** o card "Continuar escrevendo" usa o mesmo material dos cards de apps; as listas ficam numa folha opaca, e só o que não está publicado leva etiqueta. A seção de apps não mudou.
- **Editorial (`/write`):** artigo, tutorial e projeto numa linha (sem nota: ela se escreve no Caderno, decisão do dono), trilhas como pastas e livros com a própria capa, lado a lado.
- **Rodapé interno (`AppFooter`):** uma pasta na cor da tinta do tema, com os links do feed e da conta. Fica nas páginas de lista, perfil, conta e leitura; o rodapé grande (`SiteFooter`) é só da home. Editores, Caderno, leitores de trilha e de livro, publicar e páginas abertas por link (contrato, fatura, verificar) ficam sem rodapé.
- Feito (2026-12-23, `fix/navbar-and-edited-date`): de 768px a 1024px a busca não cobre mais o menu nem o perfil; ela encolhe, e os lados mantêm a largura do conteúdo.
- Feito (mesma branch): abrir um documento no editor, sem mudar nada, não salva mais nem atualiza "Editado em". Acontecia com texto gravado fora do editor (seed ou API), porque `setEditable` do TipTap avisa uma edição que não houve.
- Botões da navbar (mesma branch): navegação, busca e tema usam o mesmo botão e o mesmo painel (`components/nav-button.ts`). O botão inverte a cor enquanto aberto, um segundo toque fecha e tocar em outro troca. No celular, os três painéis descem da navbar na largura da tela; a busca não cobre mais a navbar.

## Próximos passos (2026-12-21)

Tudo o que foi construído até aqui está em `main` (tutorial: front #64, API #32; projeto: front #65, API #33). Nada foi publicado em produção. Ordem sugerida, do menor ao maior:

1. ~~**Fechar o ciclo de tutoriais e projetos**~~ Feito em 2026-12-21 (branch `fix/published-edits`):
   - Salvar pelo editor um documento já publicado, ou mudar os exercícios de um tutorial, atualiza a página pública na próxima visita (`refreshIfPublished`).
   - O cabeçalho do editor cabe no papel a 320px em artigo, tutorial e contrato (o contrato passava também a 360px). No papel mais estreito, o contrato esconde o atalho para o painel de contratos.
   - Os projetos de teste do banco local ficam (decisão do dono).
2. **Primeiro deploy**, ainda distante (dono, 2026-12-21); os itens 3 e 4 vêm antes (ver "Pré-produção" e "Retomar aqui"):
   - Configurar o deploy do front com `NEXT_PUBLIC_API_URL`, e o CORS e o cookie de refresh da API para `blklight.dev`.
   - Gerar `CONTRACT_SEAL_KEY` e guardá-la só no cofre de segredos.
   - Rodar todas as migrações até a `0055` (Caderno `0050`–`0052`, trilha `0053`, tutorial `0054`, projeto `0055`).
   - Subir a API antes do front.
3. **Conferências das telas novas** (2026-12-21, branch `fix/narrow-screens`): Caderno, trilha, tutorial e projeto a 320px e 390px, temas claro, escuro e livro, e `prefers-reduced-motion`.
   - Nenhuma tela rola de lado, e nada se desloca com movimento reduzido.
   - Corrigido no editor de projeto: título cortado embaixo; título de seção e legenda dos números cortados em tela estreita; controles da primeira seção abertos ao entrar; fontes diferentes da leitura.
   - Corrigido na trilha: "Estante" e "Voltar à mesa" cobriam a pasta; "Anterior", "Próxima" e os botões de abrir eram pequenos demais para o dedo.
   - Corrigido em outros lugares: separadores soltos na linha de datas do leitor; área de toque dos links pequenos (`touch-target`).
   - Falta: Safari (precisa de um aparelho), o quadro de anotações da trilha no celular e o Caderno com muitas páginas e notas.
   - Código no claro e no livro: tema `github-light-high-contrast` do Shiki, com os comentários um tom mais escuros; no escuro, `github-dark` com os comentários mais claros (decisão do dono, 2026-12-21).
4. **Próxima funcionalidade, a escolher pelo dono** (cada uma pede desenho antes):
   - Feito: **tutorial como avaliação e Passaporte** (2026-12-22), ver "Avaliação e Passaporte".
   - **Sandbox executável:** bloco "Exemplo executável" só em tutoriais e projetos (seção "Sandbox executável").
   - **Votação de novidades:** componentes do Cult UI já avaliados (seção "Tutoriais e projetos").
   - Feito: **enquete num artigo** (2026-12-21), ver "Enquete num artigo".
   - **Filtros de imagem:** a capa de livro não aceita os presets (`books.zod.ts`), há dois "Sépia" parecidos no seletor, e a texturização é fase futura.
5. **Débito técnico** (sem pressa): aviso de "instant navigation" nas páginas logadas e rotas com `instant = false`; alertas do Dependabot e branches antigas; destino de `legacy-content/`; avisos herdados do Biome.

## Resolvido na rodada de a11y + feed (2026-12-01, branch `fix/a11y-feed`)

- Texto do destaque: gradiente de baixo para cima no celular e meio mais escuro no `md`. Pior pixel atrás do resumo: 3,15:1 → 4,74:1 a 1440px, 6,1:1 a 390px (medido com uma capa só).
- Modelo do card só pelo id: filtrar não troca mais o modelo. Vizinhos com o mesmo modelo podem acontecer (o grupo sem capa só tem Texto e Manchete).
- Card Paper: resumo, tags e metadados na cor cheia do autor, sem opacidade.
- Foco invisível: `focus-visible:outline-solid` nas 20 ocorrências com `outline-none` fora de `src/components/ui/`.
- `scroll-padding-top` no `html` (navbar) e, no feed, também a barra de filtros no `lg` (`[data-sticky-filters]`).
- Menu de conta: o foco abre no primeiro atalho; Tab fecha o painel e segue a partir do gatilho.
- Não conferido nesta rodada: temas escuro e livro, Safari/Firefox, outras capas no destaque.

## Feed e cards

### Prioridade alta

#### Modelos para documentos sem capa

- Feito em 2026-12-23 (`feat/feed-cards`, escolha do dono): sem capa, o feed sorteia entre Texto, Manchete, Jornal e Linhas; com capa, entre Pôster, Mídia, Pasta, Linhas, Painel (hud) e Vertical (`src/features/documents/to-bento-item.ts`). O autor também pode escolher qualquer um ao publicar.
- Continuam só no lab: ficha técnica, field report, postal e envelope.
- Ideias descartadas: recorte de jornal, ingresso, planta técnica, polaroid, pôster de risografia e cartão-postal.

#### Posição da aba de tipo escolhida pelo autor

- **Hoje:** cada modelo tem uma posição padrão. A aba fica rente nos cards retos (Texto, Selo) e recuada 24px nos curvos e chanfrados, sempre com 2px de raio.
- **Planejado:** o autor escolhe onde a aba fica no próprio card. Isso precisa de um campo no estilo do documento (API) e de um controle no "Editar design".

### Prioridade média

#### Link do autor no card

- O link do autor tinha 79×16px na Ficha. A Ficha saiu, mas vale conferir que todo link de autor nos cards tenha pelo menos 24px de altura (WCAG 2.5.8).

#### Temas escuro e livro

- Feito em 2026-12-23 (`fix/card-themes`): no escuro, o fundo amarelo é um dourado escuro (era oliva), e Pasta e Pôster têm contorno; no livro, o Jornal usa o papel sépia.
- Em aberto: o duotone amarelo em capa escura fica oliva, em todos os temas. Mudar isso altera a cor de todas as capas de artigo sem filtro escolhido.

#### Manchete com filtro ativo

- **Problema:** o título usa a cor da superfície (`surface.onDark`). Com o feed filtrado, um título magenta pode ficar sob a aba amarela de Artigo.
- **Caminho:** com `TypeInkContext` ativo, usar um título claro ou uma cor que não seja de tipo.

#### Duotone com duas imagens

- **Problema:** o Cover e o banner do destaque ainda empilham duas `<img>` (com e sem filtro). O banner marca as duas com `fetchPriority="high"`.
- **Caminho:** usar uma imagem só, com o filtro saindo no hover, e uma única imagem com prioridade alta.

#### `srcset` das capas

- As capas vêm de endereços arbitrários informados pelo autor. Variantes de largura dependem de um serviço de imagens na API, ou de uma lista de domínios permitidos para usar `next/image`.
- **Atualização (2026-11-23):** a API agora tem upload (`POST /api/v1/uploads`). Uma capa enviada por upload é salva inteira, com até 1920px de largura. O card exibe essa capa com 160px de altura, mas baixa o arquivo inteiro: na capa de teste, 313 KB.
- **Por que não basta uma variante "do card":** o feed escolhe o modelo do card sozinho (`toBentoItems`), e o mesmo documento aparece em vários formatos: faixa do feed, metade lateral, banner do destaque, perfil, organização, celular e desktop. Uma versão recortada para um formato fica errada nos outros.
- **Caminho:** reduzir por largura, sem recortar.
  - Gerar 2 ou 3 larguras a partir da imagem já enviada (por exemplo 480, 960 e o original), com o mesmo nome e um sufixo: `<id>-480.webp` e `<id>-960.webp`. Não precisa de coluna nova.
  - Cada card declara `srcset`/`sizes`, e o navegador baixa só a menor largura que basta. O recorte continua no CSS (`object-cover`).
  - Gerar no upload da capa ou depois, com um script que processa as capas já enviadas. Para capas por URL externa, usar a URL original.
- **Futuro: etapa de ajuste da publicação.** Quando o autor puder escolher o card, essa etapa pode guardar o modelo escolhido e o ponto de foco da capa, e mostrar a prévia do recorte em cada formato. As larguras continuam valendo.

#### Posição da capa nos cards

- **Problema:** o autor ajusta o ponto de foco da capa (`coverSettings.position`), mas só o artigo e o preview respeitam esse ajuste. Os cards recortam sempre pelo centro, e o rosto ou o assunto pode ficar fora do recorte.
- **Por que não foi feito:** cada modelo de card tem um formato diferente. Um único ponto de foco pensado para a altura do artigo nem sempre serve para todos.
- **Caminhos:**
  - aplicar o mesmo `objectPosition` do artigo em todos os cards;
  - ou guardar um ponto de foco em porcentagem (`x%`, `y%`), escolhido clicando na imagem.

#### Dois sistemas de card

- Perfil e página de organização usam `src/components/feed/document-feed-card.tsx`, com data, aba e badge diferentes do feed.
- Os feeds do autor e de quem você segue não trazem `style` (só o público e o de organização). Depende da API.

### Prioridade baixa

- O contador "12/22" está dentro do `h2` "Mais recentes" (`src/app/feed/page.tsx`). Tirar do título ou dar um `aria-label`.
- As categorias vêm em inglês da API ("Photography", "Software Architecture"), numa interface em pt-BR.
- Uma palavra fica sozinha na última linha do resumo do Media a 390px.
- Cards Texto sem resumo ficam metade vazios. O título poderia crescer quando não há resumo.
- As células ficam com opacidade 0 até entrarem na tela (`bento-cell.tsx`), então print e captura de página inteira saem com a grade vazia.
- Buraco ocasional no fim do grid.
- Hover no tema livro: confirmar que o `mix-blend-multiply` do card Texto não clareia o fundo.

## Acessibilidade e navegação

### Prioridade alta

#### Navegação e busca no celular

- Feito em 2026-12-23 (`feat/mobile-search`): abaixo de `md`, uma lupa na navbar abre a busca em tela cheia (`src/components/mobile-search.tsx`), com os mesmos resultados da barra do desktop. `⌘K` também abre.
- Falta conferir num celular real: se o teclado sobe sozinho ao abrir (o iPhone pode pedir um toque no campo) e se arrastar a lista o recolhe.

### Prioridade média

#### Navbar e menu de conta

- O seletor de tema existe em dois lugares: o botão ao lado do perfil e o menu de conta. Decidir se o botão fica.
- `@ultimate` no menu de conta em 10,4px.

## Faturas

Decisões e rumo (dono, desconto e imposto, contratos, futuro): `docs/FATURAS.md`.

### Estado (2026-12-01)

Pronto para uma v1 e já em `main` (PRs #31 no front, #8 na API). O app ainda está em `beta` (convite). Para abrir, trocar o `access_mode` de `invoices` para `open` em `/admin/apps`; o card do onboarding já foi conferido.

Críticas do Impeccable: 23/40 em 2026-11-30 e 23/40 na crítica de pré-lançamento (`.impeccable/critique/`), cujos três P1 foram resolvidos: link público com status, margem privada fora do documento do cliente, marca obrigatória para gerar o link. Rascunhos podem ser excluídos.

### P2 da crítica (2026-12-01, branch `fix/invoices-p2`)

Resolvidos:

- "Gerar link" pede confirmação (o documento fica travado).
- Rascunho inválido no envio mostra `INVALID_DRAFT` (erro só do front) e destaca os campos, em vez de `NOT_EDITABLE`.
- O motivo do botão desabilitado virou texto comum (`text-sm`), não versalete.
- Cabeçalho dos itens com a coluna "Item".
- Marca avisa alterações não salvas (na tela e ao sair da página com `beforeunload`; a navegação interna do Next não é interceptada).
- Autosave com erro mostra "Tentar de novo".
- `Enter` aciona a ação primária quando o foco não está num controle (`usePrimaryEnter`, botões com `data-primary`).

Falta:

- Ações em lote no painel.
- Divulgação progressiva no formulário (desconto, imposto, contrato, notas num primeiro orçamento): avaliar.
- Da mesma crítica, fora da lista P2: documentos de R$ 0 podem ser enviados; o formulário de aprovação pública não move o foco; tooltips não funcionam bem no toque.
- Conferido no Chromium com a conta admin local: coluna "Item", motivo do bloqueio em texto comum, `Enter` abrindo a confirmação de "Gerar link" (e "Voltar" mantendo o rascunho), aviso de alterações não salvas na Marca sumindo após salvar. Não conferidos no navegador: "Tentar de novo" (exige falha da API) e `INVALID_DRAFT` (o botão já fica desabilitado com rascunho inválido; o erro cobre a corrida).

### Não conferido

- Firefox, Safari e impressora física (só "Salvar como PDF" no Chromium).
- Fatura cancelada no link público: conferido só no código, não há fatura cancelada no banco local.
- Organização com um membro real: o papel `member` foi simulado no navegador; a API cobre nos testes de integração.

### Outros

- **Decisão da plataforma:** títulos em Inter no resto da plataforma (/dashboard, /account) contra display mono no DESIGN.md. Faturas já segue o DESIGN.md.
- **`src/components/ui/select.tsx`:** editado à mão (lista com a largura do conteúdo, alinhada ao início). Um `shadcn add select --overwrite` desfaz.
- **API:** listagens paginadas no SQL para donos com milhares de documentos.
- **Cotação:** conversão dos totais do painel pela API (Frankfurter via proxy, cache diário); o CSP do front bloqueia a chamada direta.

## Leitura e Dossiê

### Conta e perfil (2026-12-11, mergeado em 2026-12-14: front #60, API #29)

- **Branches:** front `feat/account-settings` e depois `feat/profile-page` (empilhada); API `feat/account-security` e depois `feat/profile-page` (empilhada). Mergear na ordem.
- **Conta (`/account`):** menu lateral com Perfil, Privacidade, Segurança, Preferências e Apps (`src/features/account/`). API nova: `GET /auth/account` (métodos de login) e `POST /auth/change-password` (troca ou cria senha e encerra as outras sessões). O OAuth de vincular volta para `/account/security`.
- **Perfil (`/[username]`):** largura total, crachá classic, contadores de seguidores e seguindo com as listas, abas `?tab=` (documentos com filtro por tipo, livros, trilhas). As estantes viraram `BookShelfView` e `TrailShelfView`. A API devolve `isSelf`, `followersCount` e `followingCount`. O dono vê o próprio perfil privado. `bioPrivate` só vai para o dono e para seguidores aceitos (fecha o vazamento citado em `[username]/page.tsx`).
- **Em aberto:**
  - ~~ajustar o visual com as referências do Mobbin~~ (feito em 2026-12-13, ver "UI do perfil e da conta" abaixo);
  - não testados no navegador: trocar senha, excluir conta, vincular GitHub/Google (os botões de login social do front ainda estão desligados);
  - as listas de seguidores não são paginadas (a API devolve tudo);
  - o filtro de documentos não tem "nota", mas notas aparecem em "Todos";
  - o grid de documentos tem alturas desiguais;
  - número de membro no crachá ainda é "—".
- **Refatoração (branch `refactor/split-large-files`, empilhada em `feat/profile-page`):** nenhum arquivo escrito à mão passa de 500 linhas. `api.types.ts` e `form.schemas.ts` viraram re-exports de `src/types/api/` e `src/types/forms/`; editor, leitor de livro, editor de capa, faturas, toolbar, capa do livro, publicação, selos, quadro de notas, admin de apps e dossiê foram divididos por responsabilidade, sem mudar comportamento. `bun run lint` agora roda `scripts/check-file-size.ts` e falha acima de 500 linhas.
  - Visto ao dividir, não corrigido: o quadro de notas tem texto fixo em pt ("Filtrar por aba", "Todas", "Soltas"); o admin de apps tem "Convites" e "profile id" fixos.
- **UI do perfil e da conta (2026-12-13, mergeado em 2026-12-14):** front `feat/profile-account-ui` (empilhada em `refactor/split-large-files`), API `feat/profile-cover` (empilhada em `feat/profile-page`, migração `0047_profile_cover`). Design em `docs/superpowers/specs/2026-12-13-profile-account-ui-design.md`.
  - **Perfil:** faixa de capa no topo, com o crachá sobreposto. Sem capa, a faixa mostra as capas dos últimos documentos; sem nenhuma, fica tracejada. O dono sem bio vê "Adicione uma bio".
  - **Ajustes (mesmo dia):** menos espaço em volta do topo, capa mais alta. Abaixo do topo, o perfil tem duas colunas: à esquerda um trilho com Sobre (bio), Links (ícones do svgl, que agora aceita Instagram e Bluesky), Experiência e "membro desde"; à direita as abas. Experiências profissionais no estilo LinkedIn ficam num `jsonb` em `profiles` (migração `0048`), salvas pelo `PATCH /me` e editadas em `/account/experience`.
  - **Segunda rodada:**
    - A capa sangra o padding da página e ficou mais alta, e o crachá fica metade sobre ela.
    - A capa aceita a mesma aparência das capas de documento (filtros, texturas, impressão) via `coverSettings` (migração `0049`), ajustada em "Ajustar aparência".
    - Experiência virou a aba `?tab=experience`.
    - Os documentos usam os cards do feed (`BentoGrid` + `FEED_CARDS`, uma coluna a menos por causa do trilho); para isso, `/profiles/:username/documents` agora traz `style`.
  - **Conta:** identidade no topo do menu, grupos Conta e Plataforma, linhas rótulo × controle, tema escolhido por miniaturas. Foto e capa usam `ImageField`, com o link externo escondido em "Colar link".
  - **Terceira rodada, perfil público separado da conta:** o perfil público é editado em `/profile/edit`, escolhido no lab `/lab/profile-edit`.
    - Abas numeradas (Imagens, Sobre, Links, Experiência; `?tab=`), com o crachá ao vivo à direita, sobre o fundo do onboarding. Salvar (Sobre e Links) fica no topo.
    - A capa é ajustada na própria página: a faixa fica presa no topo; a aba Imagem envia ou usa a capa de um documento, e a aba Aparência mostra o painel das capas de documento.
    - Redes: as seis principais sempre aparecem, e as outras 15 são escolhidas numa tabela por grupo. A lista fica em `NETWORKS` (`components/profile/social-links.ts`), e a API aceita as mesmas chaves.
    - Redes sem endereço de perfil (Site, Stack Overflow, Substack, Mastodon, Discord) só aceitam URL completa.
    - `/account` ficou só com o sensível e abre em Segurança. Cada página é uma ficha única com linhas numeradas, e Excluir conta é uma linha toda em crimson.
  - **Quarta rodada, perfil público "J" (2026-12-14):** escolhido no lab `/lab/profile` entre 12 variantes; as outras ficam lá para reaproveitar.
    - À esquerda, a "Ficha do usuário" (`ProfileAbout`): linhas numeradas Sobre, Links e Agora (trabalho atual), "membro desde" no rodapé. No celular fica recolhida em Sobre, com "Ver ficha completa".
    - À direita, abas de pasta (`components/profile/folder-tabs.tsx`) com a curva do cabeçalho do editor: a aberta em tinta, as fechadas em cinza atrás, cada uma com número e contagem (`use-tab-counts.ts`, mesmas consultas das abas). Setas, Home e End trocam de aba. O corpo da pasta é papel com cantos de baixo arredondados.
    - Visitantes só veem uma aba quando se sabe que ela tem conteúdo; o dono vê todas.
    - Experiência: período "mar. 2024 — atual" à esquerda, cada trabalho num `CornerFrame`, com a duração nos que acabaram.
    - Topo mais curto (capa `md:h-80`, nome `md:text-5xl`), fundo de papel na página; `/account` perdeu a grade que acinzentava tudo.
    - A estante puxa a capa para o lado quando o texto ao lado não cabe (`Shelf`), em vez de abrir por cima da coluna vizinha.
    - Segurança mostra as regras da nova senha (`components/forms/password-rules.tsx`, o mesmo do cadastro).
  - **Não testado no navegador ao mergear (2026-12-14, front #60 e API #29):**
    - trocar senha e excluir conta;
    - vincular GitHub/Google (os botões de login social do front seguem desligados);
    - perfil privado visto por visitante (ficha, abas escondidas, cadeado);
    - Livros e Trilhas com conteúdo no perfil real (contagens, estante dentro da pasta, capa puxada);
    - tema livro no perfil, na conta e em `/profile/edit`;
    - envio de capa e avatar em `/profile/edit`; trocar o username por lá;
    - as migrações `0047`–`0049` num banco que não seja o de dev.
  - **Em aberto:**
    - contagens de livros e trilhas disparam as duas consultas ao abrir o perfil (antes só ao abrir a aba);
    - a duração da experiência usa abreviações em inglês ("yr", "mo") e não foi revista;
    - `/lab/profile-edit` já cumpriu o papel e pode sair;
    - a migalha da barra de busca mostra o slug em inglês ("Conta / privacy");
    - a faixa pisca tracejada antes da colagem carregar;
    - livros fora da colagem;
    - não há trabalhos fixados.
- **Labs só em desenvolvimento (2026-12-14):** as páginas de `src/app/lab` são `page.dev.tsx`, como o `/components`. `next.config.ts` só lê `*.dev.tsx` fora do build de produção, então `/lab` não existe em produção. O `layout.tsx` do lab continua normal: com ele também em `.dev.tsx`, o build quebrava ao checar os tipos que o servidor de dev gera em `.next/dev/types`.
- **Depois:** o Caderno, ferramenta pessoal de estudo que junta Notion, Obsidian, Jupyter e un.ms/research. Plano aprovado em 2026-12-13 (`~/.claude/plans/tem-alguns-itens-importantes-*`). Próximo item, agora que o ajuste de UI foi feito.

### Caderno, fase 1 (2026-12-14, branch `feat/notebook` nos dois repos, mergeado em 2026-12-16)

Plano: `~/.claude/plans/podemos-focar-na-parte-sorted-puffin-*.md`. O lab fica em `/lab/notebook`.

- **Feito:**
  - API: tipo `page`, tabela `notebook_pages`, árvore, mover, arquivar e `POST /notebook/pages/:id/sources`.
  - Front em `/notebook`: árvore na gaveta da esquerda e abas dos documentos abertos.
  - Editor com salvamento automático e células (marca na margem, alça, menu e atalhos estilo Jupyter).
  - Blocos: subpágina, nota colorida e fonte.
  - "Abrir no trecho" em duas colunas, e a gaveta da direita com Anotações e Sumário.
  - "Enviar ao caderno" no leitor de artigos.
- **Não conferido:**
  - arrastar células por toque;
  - tema sépia;
  - nota e fonte no celular;
  - a margem com marca e alça, que some abaixo de `md`.
- **Limites conhecidos:**
  - Duas abas na mesma página: cada salvamento diz de que versão partiu (`baseUpdatedAt`) e a API recusa com 409 se a página mudou. O editor então junta no fim os blocos que faltam. Se as duas abas mudaram o mesmo parágrafo, ficam as duas versões. Um bloco apagado na outra aba volta. Só o caderno usa isso; os outros editores continuam sobrescrevendo.
  - A fonte guarda uma cópia do título e do autor, e um documento renomeado a deixa com o título antigo. O "Abrir no trecho" já acha o documento pelo id, mesmo com outro slug.
  - Com o marcador ligado, a barra "Marcar/Comentar" e a lista "Guardar em" podem se sobrepor quando a lista abre para cima.
- **Falta:**
  - Execução de código (fase Jupyter).
  - Os itens da seção "Lab — o que falta" do plano: `a`/`b`/`dd`, `?`, `+` entre blocos, fixar gavetas, abas no leitor ao lado.

### Caderno, fase 2: ligações (2026-12-15, mesma branch, mergeado em 2026-12-16)

- **Feito:**
  - API: `document_links` (migração `0051`), refeita a cada salvamento do texto. Rotas `GET /notebook/links` e `GET /notebook/pages/:id/backlinks`.
  - `[[` lista as páginas e cria uma nova, ao lado da aberta, quando o nome não existe. `[[Título]]` digitado inteiro também liga. Só o id fica no texto, então renomear atualiza o rótulo.
  - Prévia ao passar o mouse, aba Ligações na gaveta da direita e grafo em `/notebook/graph` (botão no topo da árvore).
- **Não conferido:** tema sépia, toque e leitor de tela.
- **Limites conhecidos:**
  - A prévia só abre com mouse ou foco. No toque, o clique abre a página.
  - O grafo mostra só as ligações `[[ ]]`, não a hierarquia da árvore, e não tem zoom. Foi testado com 200 páginas; acima disso, avaliar `d3-force`.
  - Arquivar uma página deixa "página removida" no lugar da ligação.

### Caderno, fase 3: saída do código (2026-12-15, mesma branch, mergeado em 2026-12-16)

- **Feito:** o bloco de código do caderno ganhou uma saída, com texto, imagem ou os dois. Abre com `Ctrl+Enter` no código ou pelo menu da célula; `Esc` volta a selecionar a célula. A saída faz parte do bloco, então move, duplica e apaga junto com o código. O "Visual de erro" do bloco também pinta a saída.
- O modo célula do plano (margem numerada e teclado) já tinha vindo na fase 1 e vale sempre, sem botão de ligar.
- **Não conferido:** colar imagem na saída, tema sépia e toque.
- **Limites conhecidos:**
  - Só o caderno tem saída. O "Virar artigo" a converte em blocos comuns.
  - Nada é executado: o resultado é colado à mão.

### Caderno, fase 4: fontes (2026-12-15, mesma branch, mergeado em 2026-12-16)

- **Feito:**
  - Aba Fontes na gaveta da direita: os documentos citados na página, com os trechos de cada um. O título abre o documento ao lado.
  - Página `/notebook/reading` ("Notas de leitura", botão no topo da árvore): tudo o que a pessoa marcou ou comentou em documentos, por documento. "Levar ao caderno" cria a fonte e, se houver comentário, uma nota logo abaixo.
  - API: `GET /notebook/reading`, `GET /notebook/documents/:id` e `comment` em `POST /notebook/pages/:id/sources`.
- **Não conferido:** tema sépia, toque, e notas tiradas pelo dossiê (o teste usou notas criadas pela API).
- **Limites conhecidos:**
  - Notas soltas do dossiê, sem documento, não aparecem em "Notas de leitura".
  - A página lista as 1000 notas mais novas, sem paginação, e leva uma nota por vez.
  - Se o documento saiu do ar ou ficou privado, as notas continuam lá, mas sem título e sem "Levar ao caderno".

### Caderno, fase 5: busca e "Virar artigo" (2026-12-15, mesma branch, mergeado em 2026-12-16)

- **Feito:** busca no topo da árvore e no CommandBar (`⌘K`), no título e no texto, sem acento. Botão "Virar artigo" na página. Decisões em `docs/CADERNO.md`.
- **Não conferido:** tema sépia, toque e leitor de tela.
- **Limites conhecidos:**
  - A busca lê todas as páginas do autor a cada pedido. Acima de umas 1000 páginas, trocar por índice de texto no Postgres.
  - "Virar artigo" sempre cria um rascunho novo; clicar duas vezes em momentos diferentes cria dois.
- **Decisão do dono:** "Páginas relacionadas" (`/memory/related`) mandaria páginas privadas ao Gemini. Não foi feito.
- **Próximo:** as cinco fases estão prontas. Falta revisar, abrir os PRs (front e API) e rodar as migrações `0050` e `0051` nos outros ambientes.

### Caderno como app da plataforma (2026-12-16, mesma branch, mergeado em 2026-12-16)

- App `notebook` no catálogo, com card no onboarding e em `/account/apps`. A API barra as rotas do caderno sem ele; quem já tinha páginas continua com acesso.
- Conferido no navegador com a conta de onboarding: escolher o card, entrar no Caderno, desativar e ver a tela de ativação.
- Caderno vazio oferece "Começar com um exemplo", e `/notebook/archived` restaura ou exclui de vez as páginas arquivadas.
- Antes do deploy: rodar a migração `0052` junto com `0050` e `0051`, e a API antes do front.
- Conferido com toque simulado (Pixel 7, 2026-12-16): abrir, escrever, criar, renomear, mover e arquivar páginas, mover nota, menu do código, criar e seguir ligação, excluir.
- Não conferido: temas escuro e sépia do card; aparelho de verdade (teclado na tela, arrastar com o dedo, seleção de texto para "Enviar ao caderno") e iPhone/Safari.

**Pendências do Caderno** (não impedem o lançamento):
- Teste instável: às vezes `bun run test` sai com erro mesmo com todos os testes passando (`HTMLElement is not defined`). O `setTimeout` de 50 ms de `openOutput` (`src/features/notebook/cells.ts`) dispara depois que `tests/notebook/cells.test.ts` acaba.
- Exportar o caderno, por exemplo em Markdown.
- Abas no leitor ao lado, para vários documentos.
- Atalhos: `a`/`b` (inserir acima/abaixo), `dd` (apagar) e `?` (folha de atalhos).
- Zoom no grafo.
- Teste com leitor de tela.
- Busca por índice do Postgres quando alguém passar de umas 1000 páginas.
- Imagens de páginas excluídas continuam no armazenamento, com endereço público difícil de adivinhar. Apagar na limpeza de imagens sem uso, que ainda não existe (tabela `uploads`).

**Futuro do Caderno** (dono, 2026-12-16):
- "Páginas relacionadas": exige decidir se páginas privadas podem ir ao Gemini.
- Executar código de verdade.

### Retomar aqui (2026-12-09)

**Contratos em `main`:** v1 (front #48, API #19), documento genérico (#49, #20), signatários (#50, #21) e selo com QR e folha de registro (#51, #22). Decisões em `docs/CONTRATOS.md`.

**Antes do primeiro deploy da API em produção** (ainda não existe):
1. Rodar as migrações até a `0044` (`0037`–`0042` são de contratos; `0043` cria o app Contratos e assinaturas e o ativa para quem já tinha contratos; `0044` abre o app Faturas, que deixa de ser beta).
2. Gerar a chave do selo (comando no `.env.example`) e guardar em `CONTRACT_SEAL_KEY`, só no cofre de segredos. Sem ela, produção não sela. Trocar a chave depois: a pública antiga vai em `CONTRACT_SEAL_RETIRED_KEYS`.
3. Contratos enviados antes dos signatários (só existem no dev) precisam ser reenviados para ganhar links de assinatura.

**Fase E feita** (branch `feat/contract-proofs`): carimbo de tempo da DigiCert no selo e código por e-mail antes de assinar. O código só funciona com o e-mail ligado (`FEATURE_EMAIL`); falta testá-lo com e-mail real. Detalhes em `docs/CONTRATOS.md`.

**Depois:**
- ~~**Criar o platform app "Contratos e assinaturas"**~~ Feito em 2026-12-09 (`feat/contracts-app`). O app é `contracts`, aberto, por isso aparece no onboarding. A migration 0043 cria o app e ativa-o para quem já tinha contratos. A API exige o app nas rotas de autor de `/contracts` e para criar ou trocar um documento para o tipo contrato. Assinar nunca exige o app: o link público, `/contracts/to-sign` e "Para assinar" ficam abertos, e links já enviados continuam valendo mesmo com o app desligado. **Apps que combinam:** `pairsWith` em `app-meta.ts` (só no front) diz quais apps vão bem juntos sem depender um do outro; o verso do card mostra "Combina com". Com os dois ativos, as pontes aparecem (gerar contrato a partir da fatura, importar clientes no contrato); com um só, vira uma dica que leva a `/account/apps`. Modelo para os próximos pares.
- **Apps, 2026-12-09** (front #55 e #56, API #26):
  - Apps sem telas (`available: false` em `app-meta.ts`) ficam escondidos no onboarding e em `/account/apps` até existirem.
  - Faturas está aberto a todos, sem convite.
  - O nome de cada app vem de `apps.<slug>.name`, por idioma: Editorial/Publisher/Editorial, Faturas/Invoices/Facturas, Contratos e assinaturas/Contracts & signatures/Contratos y firmas. O admin continua vendo o nome do catálogo da API.
  - Desativar um app sempre dava 404, porque a tela mandava o id do catálogo e não o id da ativação. Corrigido.
- **Calculadora de Faturas** (`/invoices/calculator`, front #56): sugere o valor/hora a partir de renda, custos, impostos e horas cobráveis, e orça um trabalho por tarefas, complexidade e contingência. Copia um texto para o cliente. Nada é salvo. Conferida no celular: no celular, o nome da tarefa ocupa uma linha inteira.
- **Analisar depois: aviso de "instant navigation" nas páginas logadas.** Em desenvolvimento, o Next mostra `Route "…": Could not validate that a segment in your UI has instant navigation` nas páginas que só renderizam no cliente, depois do login (`RequireAuth`). Já resolvido em `/onboarding`, `/invoices`, `/invoices/[id]`, `/invoices/calculator` e `/contracts/*`: a `page.tsx` vira página de servidor com `export const instant = false` e envolve o componente cliente.
  - Candidatas, sem `instant` e com login: `/account`, `/account/apps`, `/admin`, `/admin/users/[id]`, `/dashboard`, `/edit/[id]`, `/edit/book/[id]` (e `/preview`), `/edit/trail/[id]` (e `/preview`), `/invoices/brand`, `/invoices/clients`, `/write`, `/write/[type]` e `/`.
  - Conferir no navegador uma a uma antes de mudar.
  - Alternativa: configurar `validationLevel: 'manual-warning'`. Ver `node_modules/next/dist/docs/01-app/02-guides/instant-navigation.md`.
- **Card na publicação v1** (front e API `feat/publish-card`, 2026-12-09/10; parte de `feat/image-filters`): rota `/edit/[id]/publish` (o botão Publicar salva e navega; overlay removido), etapas numeradas (card, categoria e tags, quando), prévia como feed simulado com o card do autor contornado; categorias em 12 áreas (migração 0046 junta duplicadas, nomes traduzidos por slug) com busca e mais usadas; sugestões de tag só com tags usadas; o autor escolhe o modelo do card (padrão = sorteio por id) e a aparência da imagem (igual à capa ou própria); prévia ao vivo nos tamanhos do bento. `card_settings` na API (migração 0045). Modelos novos no feed: hud e réplicas do allnew (backdrop, vertical, simple). Em aberto: agendamento só visual (falta API); dificuldade do tutorial nos cards do allnew não existe mais; posição da aba do tipo; mudar só o card não marca o documento como alterado (salva ao confirmar). Atualização 2026-12-10: assistente de 4 etapas (card, categoria e tags, quando, confirmar publicação) com barra de etapas no topo, cabeçalho invertido, estilo mesa de luz, colunas com rolagem própria e barras finas; prévia "no feed" ou "só o card"; filtro do card sempre editável ("padrão do modelo" visível). Selo removido. Grid em masonry (linhas de 4px, cada card com a altura do próprio conteúdo, mínimo de 12rem por linha de tamanho, vizinhos não esticam; dense tapa buracos); título nunca é cortado e tem 24px em todo card (`CARD_TITLE`, como no allnew); autor, data e curtidas sempre no rodapé; cards do feed sem tags nem categoria (o Painel ainda mostra a categoria na telemetria); só o resumo tem limite de linhas. Modelos só do lab ainda usam tamanhos próprios. Pôster e Com fundo juntos (2026-12-10; escolha antiga de "backdrop" vira Pôster). **Próximo nos cards:** rework do Mídia; o dono quer propor ideias para os cards.
- **Filtros de imagem v1** (front `feat/image-filters`, API `feat/card-cover-settings`, 2026-12-09):
  - Os presets são filtros SVG de mapa de gradiente, guardados como dados em `src/components/image-filters/presets.ts`. Um único `<svg>` com todos eles fica no layout raiz (`ImageFilterDefs`), e isso resolve o "só um filtro carrega".
  - A engrenagem da capa abre dois painéis nas margens do papel: enquadramento à esquerda (`CoverFramePanel`) e aparência à direita (`CoverLookPanel`, onde entram os filtros e, depois, as texturas). Em tela estreita vira uma folha só. A capa saiu do modo design, porque depende da imagem e não de um design reutilizável; com ela saiu a galeria de capas prontas (degradês) do antigo `CoverPanel`.
  - O autor escolhe entre os 34 de `COVER_FILTERS` no painel da direita; os nomes ficam em `imageFilters.*`, nos 3 idiomas. O id fica salvo em `coverSettings.filter` e não pode mais mudar.
  - Nos cards do feed vale o filtro da capa; sem ele, o card usa o duotone do tipo. O "projeto do dia" (`featured-card`) continua com o duotone da marca.
  - `/lab/filters` compara os presets em imagens escolhidas na hora.
  - Em aberto:
    - **Capa de livro:** a API valida o filtro com `z.enum(['none','grayscale','sepia'])` em `books.zod.ts`; precisa aceitar os presets.
    - **Texturização de imagens:** grão, meio-tom etc. Fase futura, planejar o peso antes.
    - **Dois "Sépia" no seletor:** o sépia em CSS e o `duo-sepia` têm o mesmo nome e ficam parecidos.
- ~~**Ajustar os cards de apps fora do onboarding.**~~ Feito em 2026-12-22 (`feat/app-cards`): o `AppTile` não mostra mais a descrição do app. Em 2026-12-23 (`feat/app-ascii`) os cards ganharam arte em caracteres que se mexe com o mouse ou o foco (`src/components/ascii/`, comparação em `/lab/app-ascii`); no card grande a descrição ficou só no verso. App sem desenho mostra a descrição na frente. Falta conferir Safari e celular real. No dashboard, a coluna de apps ficou mais larga e lista só os apps ativos que já têm telas.
- **Contratos fora do publisher: feito** (branch `feat/contracts-out-of-publisher`, 2026-12-09). Editor em `/contracts/new` e `/contracts/[id]/edit` (rotas em inglês, como `/edit` e `/write`); `/edit/[id]` de contrato e `/write/contract` redirecionam. No editor de contrato: sem Publicar nem status; botões Enviar (salva antes; contrato assinado reenvia pelo painel, que avisa da nova versão) e Contratos. "Contrato" saiu de `/write`; o painel do dashboard e o seletor do dossiê pedem `excludeType=contract`. A API recusa publicar contrato (400). Dados não migrados: contrato continua documento `type: "contract"`.
- PDF do contrato: papel de ponta a ponta feito (sem margem de página nem moldura, margem interna repetida em cada página, texturas lisas). Fundos saem sem marcar "gráficos de segundo plano", folha branca pura, impressão sempre no tema claro, contrato sem cor/textura de papel. Em aberto: PDF gerado no servidor (Chromium) se a impressão do navegador não bastar.
- Signatários: testemunha sem área própria não assina; o editor só vê partes já salvas no painel.

**Tudo em `main`** até a leitura (front #46, API #17) e o bloco de código, formatação e fontes (front #47, API #18).

**Dossiê, estética (com o dono).** A anatomia está em `/lab/dossier/anatomy`. Já registrado em `docs/DOSSIE-PLANO.md`: orelhas, abas, capa, lombada impressa, vinco da pasta e timing do vinco (250 ms ao abrir, 150 ms ao fechar).

**Dossiê, folhear como em um livro** (2026-12-16, em `main` desde 2026-12-18, front #62). Decisões em `docs/DOSSIE-PLANO.md`, item 5. Em aberto:
- leitura entre 1024px e uns 1300px: a coluna das notas na margem fica estreita ou sem espaço;
- não conferidos: toque em aparelho real, Safari e Firefox, leitor de tela;
- em papel com cor de texto clara que não seja `#FFFFFF`, o resumo sai escuro e quase some (`getMutedTextColor`); vale também para a página pública.

**Estante (`src/components/binding/shelf.tsx`, `/[username]/trails`).**
- Feito:
  - o volume puxado cresce a partir do meio da lombada (até 1,5×, limitado pela navbar e pelo fim da janela);
  - a página não rola ao abrir;
  - a orelha da capa aparece no volume;
  - o painel de detalhes tem fundo.
- Em aberto:
  - celular;
  - fileiras por categoria;
  - variação dos volumes;
  - meio do giro não conferido quadro a quadro;
  - temas escuro e livro não conferidos;
  - a página carrega 26px mais alta que uma janela de 900px por causa do espaço reservado (`pb-40`).

**Mesa da trilha (2026-12-18, em `main`: front #63, API #31).** Substituiu o editor de três colunas em `/edit/trail/[id]`; decisões em `docs/DOSSIE-PLANO.md`. A migração 0053 (`trail_items.stamp`) está aplicada só no banco local.
- Antes do deploy: rodar as migrações `0050` a `0052` (Caderno) e a `0053`; depois subir a API e, por último, o front.
- Lombada: com nome de autor longo ("Equipe Blklight"), o código no pé aparece cortado ("TRL-…"). Ideia: pôr o código antes do nome.
- Códigos que já se repetiam no mesmo autor não foram corrigidos; a API só garante os novos.
- Não conferido: toque em aparelho real, Safari, Firefox e leitor de tela.
- A busca da mesa mostra até 50 textos por vez; o resto aparece refinando o título.
- Cada movimento de folha lê a trilha de novo antes de salvar a ordem.

**Trilhas, em aberto.**
- Leitura:
  - textos fixos em português em `study-dossier.tsx` e nos componentes de notas, a conferir.
- `PageHeader` ainda vem de `features/invoices` em contratos.
- Notas:
  - a janela de 500 ms do debounce pode perder a última edição se a aba fechar;
  - não há limite de notas por usuário.

**Livros (`books`), v1 feita em 2026-12-05 (branches `feat/books` no front e na API).**
- Decisões do dono:
  - leitura em páginas que se refluem no espaço da tela (o charme do livro);
  - capa com imagem e título; sem imagem, capa tipográfica;
  - sem notas na v1;
  - estante própria, separada da de trilhas.
- API: `GET /api/v1/books?author=` (estante, sessão opcional, progresso do leitor).
- Front:
  - `src/features/books/api.ts` (só ele fala com `/books`);
  - mesa do livro em `/edit/book/[id]` (2026-12-06, `feat/book-desk`): o livro é uma lista de seções com tipo, cada uma salva sozinha:
    - tipos: dedicatória, epígrafe, apresentação, sumário, capítulo, posfácio, agradecimentos, sobre o autor;
    - o texto mora no livro (`book_chapters.kind/title/content`), não vira documento;
    - um capítulo pode ler um texto publicado em vez de ter texto próprio;
    - redesenhada como "mesa de produção" (2026-12-06, `src/features/books/desk/`): capa aberta (contracapa, lombada, capa) editável ali mesmo, com o título na capa e a sinopse na contracapa (`jacket-editor.tsx`); controles embaixo (`cover-controls.tsx`); ficha catalográfica com categoria, tags, face do livro, endereço, o que falta e apagar (`catalog-card.tsx`); espelho de páginas embaixo, com arrastar, Alt+←/→ e "+" que abre para baixo (`flatplan.tsx`);
    - capas (`src/components/binding/cover/`, `books.cover_style` v2 com `mode`): modelos tipográfica, moldura, faixa e padrão (gerado do título, com sorteio); modo simples com qualquer cor e texto em contraste ≥ 4,5:1; imagem fica escondida em "usar uma imagem…"; só o logo do Blklight, sem texto; lombada de largura fixa; a lombada da estante segue a capa; a contracapa é a última página do leitor;
    - face do livro (`books.face`): serif (Crimson Pro, padrão), sans (Inter) ou mono;
    - escrever: `?section=<id>` abre a seção em tela cheia numa folha como a página do livro, que cresce para baixo (`section-writer.tsx`), com anterior/próxima que salvam antes de trocar; a folha usa as barras de tinta do editor de artigo (abas com a seção e o estado, tipografia = face do livro, blocos do livro, pílula de salvo; rodapé com palavras e tempo de leitura), sem o "+"; editor enxuto (`useDocumentTiptap({ variant: "book" })`): parágrafo, subtítulos, citação, divisória `* * *` e imagem;
    - prévia em `/edit/book/[id]/preview` com o leitor de verdade, sem gravar lugar nem progresso;
  - "Livros" em `/write`;
  - estante em `/[username]/books`, com `BookCover` no `Shelf`; link no perfil;
  - leitor em `/[username]/books/[slug]` (`features/books/reader/`), como um livro: abre fechado na capa, o verso da capa é o sumário (com a página de cada capítulo) e depois vêm as páginas dos capítulos;
  - as páginas viram como folhas 3D (`page-turner.tsx`, porta do `magazine.tsx` de `experiments/openzine-next`): clique numa metade, arraste além de 30%, setas, PageUp/PageDown, espaço, Home/End;
  - página dupla em tela larga e deitada, uma página no resto; o botão troca e a escolha fica salva (`book-mode`);
  - a paginação usa colunas CSS do tamanho da área de texto, então nenhuma página passa da tela; redimensionar ou trocar o modo mantém o trecho;
  - cabeço corrido, fólio, grão do papel e grade no fundo; o lugar fica em localStorage e chegar à última página de um capítulo o marca lido.
- Em aberto:
  - a virada não tem a dobra curva do OpenZine (o motor WebGL de lá vem do Paper Mono e não é MIT);
  - todos os capítulos carregam ao abrir o livro, o que pesa em livros longos;
  - capítulo de uma página só é marcado lido assim que aparece;
  - a página do leitor tem a proporção da capa da estante (630×808); tipografia do Oz: Crimson Pro (carregada só no leitor), ~18px, entrelinha 1,78, recuo 1,78em, abertura de capítulo centrada; uma página por vez desliza para o lado como no Oz (a folha 3D fica para a dupla); a dupla salva não vale em tela estreita; A−/A+ muda o tamanho da letra (0,9× a 1,75×, salvo em `book-text`) e repagina no mesmo trecho;
  - capítulo sempre começa em página nova, mas na dupla pode cair à esquerda (livro impresso abre à direita);
  - divisões de parte (Parte I…) ficaram para depois;
  - o título digitado só aparece no espelho depois do autosave da seção;
  - no celular a capa aberta rola de lado dentro da própria faixa;
  - código em livro fica para depois (trilhas servem melhor a programação);
  - ao trocar de seção com texto pendente, o save sai sem aviso se falhar;
  - todo o texto das seções vem junto com o livro (`content` inline); mover para uma rota por seção se livros longos pesarem;
  - imagens maiores que a página encolhem; tabelas e blocos de código longos não foram testados;
  - o seletor de documentos do editor lista só 50;
  - descoberta: livro não aparece no feed geral nem na busca; o feed público de livros (`GET /books` sem `author`) ainda exige login; a estante não tem fileiras por categoria;
  - social: livro não tem curtida, salvar (bookmarks são só de documentos) nem comentários; quem segue o autor não é avisado quando ele publica;
  - a imagem de prévia do link (`opengraph-image`) usa a fonte padrão do `next/og`, não a da capa, e redesenha a capa de forma simples (cor, filete, título), sem modelo, ornamento nem textura;
  - ao fechar a aba, o save pendente da mesa sai sem `keepalive` (o aviso do navegador costuma dar tempo);
  - o leitor e a prévia mantêm o papel creme no tema livro;
  - capa com imagem escondida na mesa (só livro que já tem imagem vê a opção): falta o upload guiar o formato (recorte na proporção da capa, 630×808, tamanho mínimo, ponto de foco visível) antes de reabrir.

Histórico do plano: `docs/DOSSIE-PLANO.md` (fases 0–5 e itens 1–4 feitos). Levantamento original: `docs/DOSSIE-PLATAFORMA.md`.

### Fase de Leitura (aberta desde 16/11)

Referência de aparência para estudo: https://un.ms/research.

- Feito em 2026-12-07 (`feat/reading-context`):
  - faixa de contexto fora do papel (`src/components/reader/reading-context.tsx`): tipo (leva a `/feed?type=`), tempo de leitura, publicado em e "atualizado em" quando passa de um dia (a leitura pública agora devolve `updatedAt`), categoria e tags levando ao feed filtrado;
  - o feed segue `?category=` e `?tag=` da URL; a tag aparece como chip removível (mostra o slug, não o nome);
  - sumário (`table-of-contents.tsx`): ids nos títulos 1–3 gerados do texto; no desktop, o Rail TOC da Rare UI na coluna esquerda; `<details>` fechado acima do papel no celular.
  - layout escolhido pelo dono (misto das três posições de `/lab/reader-actions`, que fica guardado): as colunas laterais começam na borda de cima do papel e encostam nele; sumário à esquerda; curtir, salvar e compartilhar na barra fixa do topo, junto do marcador (como o exemplo A, sem seguir); depois do texto, "Ver mais sobre [autor]" abre o crachá classic com bio, membro desde, seguir e ver perfil (`author-more.tsx`).
  - API: `GET /documents/:id/bookmark` (estado "salvo por mim").
  - Rare UI (`rail-toc` e `hook-sidebar` em `src/components/ui/`; o proximity saiu): licença MIT + Commons Clause + atribuição; o crédito fica na página `/about` (Sobre a plataforma, link no rodapé) e no README. Os dois lado a lado em `/lab/reader-toc`.
- Leitura, em aberto (exemplos para escolher em `/lab/author-card`):
  - modelo do crachá: hoje sempre o classic; o perfil não guarda o modelo escolhido;
  - número de membro: hoje "Nº —"; opções no lab: sequencial (precisa de número na API) ou derivado do id, como no onboarding (o perfil público não expõe o id);
  - fundo do card: hoje o padrão; opção de usar o papel do documento (o texto apagado fica com pouco contraste em papéis claros, como no próprio documento);
  - o card do autor já é um accordion com crachá em `zoom: 0.8`, publicações, redes e até três outros textos do autor ("Mais de [autor]").
- Sumário: painel no estilo do índice do dossiê (`contents-panel.tsx`: papel com grão, título grande, linha mono, placa gravada embaixo), a partir de `xl`; abaixo, a lista recolhida acima do papel. Rail TOC com o losango do logo no lugar do avião (não gira); hook com o gancho mais fechado (raio 3) na tinta do tema. As duas edições estão comentadas nos arquivos da Rare UI.
- Rodada de acabamento (07/12): painel todo gravado (título e itens) e com raio menor; página de leitura com fundo de mesa com grão (`.reader-desk`, fixo para a barra sticky casar) e sombra no papel; curtir/salvar/compartilhar no mesmo botão do marcador (`toolbarButton` em `marker-toggle.tsx`); bloco do autor numa caixa só (avatar, "Ver mais sobre" + nome, botão quadrado que gira e vira losango com ×), o card abre dentro dela; `/about` com os créditos (`about` reservado na API).
- Ações na variante E (escolhida no `/lab/reader-actions`): curtir/salvar/compartilhar numa linha acima do papel que rola junto, repetidas no fim ("Gostou do texto?") antes do bloco do autor; só o marcador fica fixo. Tipo, tempo de leitura e datas viraram um kicker dentro do papel, acima do título; categoria e tags ficam no fim do texto, antes da assinatura (`ReadingMeta`/`ReadingTopics` em `reading-context.tsx`, nas cores do papel).
- Exercícios de tutorial (a API devolve; nem a leitura nem o editor tratam ainda).
- Efeito de filtro da capa no hover (configurado no editor, ignorado na leitura).
- Layout do entorno da folha (largura total vs. coluna de leitura).

### Tutoriais e projetos (2026-12-18, `feat/tutorial-exercises`)

- Desenho aprovado: `docs/superpowers/specs/2026-12-18-tutorial-exercises-design.md`. O tutorial é o documento (teoria) mais os exercícios (quiz e prática), que um botão abre ao lado.
- Fora da v1 do tutorial: executar código.
- Pendências da v1 feitas em 2026-12-21 (front e API, `feat/tutorial-everywhere`; sem migração). Desenho em `docs/superpowers/specs/2026-12-21-tutorial-everywhere-design.md`:
  - O card mostra a faixa de nível dos exercícios (`exerciseLevels`), também na prévia da publicação.
  - A prática feita pode ser desmarcada (`DELETE /exercises/:id/submission`); quiz resolvido continua resolvido.
  - Os exercícios abrem dentro da trilha (ao lado, meio a meio) e no Caderno (sobre o texto da coluna de leitura). Conferido no navegador em `/feed_bruno/trails/teste-de-exercicios-na-trilha`.
  - As anotações ignoram os blocos de exercício ao guardar e procurar o trecho (`NOT_QUOTED` em `features/notes/anchor.ts`), porque o texto deles muda com o progresso.
  - Fora desta rodada: nível na folha do dossiê, filtro do feed por nível, tirar do progresso um quiz já resolvido.
- Projeto (2026-12-21, `feat/project-design`): lido fora do papel, como vitrine. Desenho em `docs/superpowers/specs/2026-12-21-project-plates-design.md`; visual aprovado em `/lab/project`; leitura e editor feitos; mergeado em 2026-12-21 (front #65, API #33, migração `0055`). O editor é a própria vitrine, editável no lugar (barra flutuante por bloco, "+ Seção" no índice e no fim); conferido em claro, escuro, livro e celular. Contagem de palavras na barra do projeto; sem área de design, de propósito (ela serve ao papel). Esc num bloco fecha a barra e devolve o cursor ao texto. Publicar pela página de publicação conferido no navegador, inclusive quando o endereço foi visitado antes (o 404 deixou de ficar em cache). Ideia original: ficha técnica (papel, ano, stack, links, status) e pranchas de largura total, cada seção com faixa de título personalizável. Referência: `project-presentation-builder` no repositório `all-new-blklight`. Guardar a configuração da faixa, não HTML pronto.
- Tutorial v1 (front e API, `feat/tutorial-exercises`), mergeado em 2026-12-21 (front #64, API #32): leitura com exercícios ao lado, progresso por conta, aba "Exercícios" no editor. Visual com dados fixos em `/lab/tutorial`; documento de teste em `/feed_bruno/teste-exercicios-ao-lado-do-texto`.
- Antes do deploy: rodar a migração `0054` (nível, ordem e exclusão em cascata das respostas) e publicar a API antes do front.
- Ajustes do dono (2026-12-18): a entrada para os exercícios fica dentro do papel; cada exercício tem nível (`level`: beginner, intermediate, advanced); com a coluna aberta, texto e exercícios dividem a tela meio a meio.
- Segunda rodada do dono (2026-12-18):
  - Nada de exercícios acima do título. O autor põe o bloco no texto pela lista da aba "Exercícios" (nó `exercises`, um por exercício ou um de todos) e pode arrastá-lo. Sem bloco no texto, o de todos aparece no fim.
  - O bloco usa o desenho dos blocos do Caderno (`Filed`), só em laranja e só para exercícios.
  - Cada alternativa do quiz tem explicação obrigatória (`explanations`). A API a devolve junto do resultado, e o exercício resolvido volta com a resposta.
  - O quiz não tem imagem. A prática ainda aceita a imagem do resultado esperado.
- Terceira rodada do dono (2026-12-18):
  - O bloco no texto tem papel próprio, em laranja mais forte que o das notas do Caderno, e botão baixo.
  - Cabeçalho do exercício em uma linha. Embaixo da coluna, só "Anterior" e "Próximo".
  - Alternativas separadas; a escolhida salta com `shadow-pop` (em teste pelo dono). A explicação fica num quadro abaixo das alternativas, uma por vez.
  - Com a coluna aberta, o papel não passa da largura que tem sozinho (48rem).
  - Tentativas livres no quiz, sem revelar a resposta após o erro. A questão resolvida tem "Refazer", que não tira o "Resolvido".
- Fechamento (2026-12-21): o rótulo "Publicar" segue a largura do papel, não a da janela; com três abas (tutorial e contrato), as abas do cabeçalho mostram só o ícone. No celular, a lista de exercícios desce os botões para baixo do título, e "Pôr no texto" fecha o painel para mostrar o bloco. Envio da imagem da prática conferido no navegador.
- Comportamento conhecido: o visitante sem login vê mudanças do autor (texto e exercícios) com até um minuto de atraso, pelo cache da página pública (`public-api.server.ts`, `cacheLife("minutes")`). Quem está logado busca os exercícios direto da API. Publicar e "Salvar alterações" na página de publicação já limpam a tag `doc:<user>/<slug>` (`refreshPublicDocument`, 2026-12-21); salvar pelo editor e mudar os exercícios também (`refreshIfPublished`). O atraso vale só para mudanças feitas por outros caminhos (perfil do autor, por exemplo).
- Componentes do Cult UI (MIT) avaliados e não instalados. São de votação e pedem `@radix-ui/react-use-controllable-state`. Servem a ideias futuras:
  - Enquete dentro de um artigo: feita em 2026-12-21 sem o Cult UI, sobre o `Questionnaire` do projeto.
  - Votação de novidades da plataforma: https://www.cult-ui.com/docs/components/feature-voting. O https://www.cult-ui.com/docs/components/vote-tally é parecido; escolher um.

### Avaliação e Passaporte (2026-12-22, `feat/assessment` nos dois repos)

- Desenho em `docs/superpowers/specs/2026-12-22-assessment-passport-design.md`; estados do accordion em `/lab/assessment`. O autor liga "Vale nota" no painel de exercícios. As notas ficam na tabela `assessment_results` da API (migração 0057, pendente fora do banco local).
- A resposta certa nunca é enviada ao leitor numa avaliação. Cada tentativa guarda uma cópia das questões, então editar o tutorial não muda notas dadas.
- Depois que alguém responde, o autor não pode mais ligar nem desligar "Vale nota".
- O resultado mostra os pontos de melhoria da melhor tentativa. Se a nova for pior, o leitor vê só a porcentagem dela.
- As respostas ainda não entregues ficam só no aparelho em que foram dadas.
- **Caixas de exercícios (2026-12-22, `feat/exercise-groups`):** cada caixa no texto é um grupo, com nome opcional, e abre só os exercícios dela. O nó guarda `blockId`, `exerciseIds` e `title`; o formato antigo (`exerciseId`) é lido como grupo de um (`src/features/tutorial/blocks.ts`). Sem mudança na API.
- **Caixas no sumário (2026-12-23, `feat/toc-exercises`):** o sumário do tutorial lista os títulos e as caixas de exercícios, na ordem do texto (`features/tutorial/outline.ts`). A caixa sem nome aparece como "Exercícios"; numa avaliação há uma linha só, "Avaliação". Com menos de duas linhas, o sumário não aparece. Com os exercícios abertos ao lado, a coluna do sumário continua escondida.
- Os exercícios em nenhuma caixa ficam em "Mais exercícios", no fim do texto ou onde o autor puser essa caixa.
- Numa avaliação, o leitor vê uma caixa só, com todas as questões. As outras ficam no editor e dão a ordem.
- O dono escolhe o que aparece no perfil em `/profile/edit?tab=passport` ou no próprio item do Passaporte.
- Falta conferir: o Safari.
- Ficou fora: correção pelo autor, cronômetro, sorteio de questões, certificado em PDF, credencial, estatísticas para o autor e avaliação de outros tipos de documento.

## Editor

- Inserir imagem (pelo "+", "/" ou a alça) ainda usa `window.prompt`; trocar por um diálogo como o da capa.
- O menu de inserção pode ganhar lista de tarefas, embed e tabela (extensões open-source).
- A alça de bloco some no celular (abaixo de 768px) e em linhas vazias, onde fica o "+".
- A hifenização em português não apareceu no Chromium do Playwright; conferir no Chrome do dia a dia.
- Atualizar a URL para `/edit/<id>` após o primeiro salvamento (conferir se já foi feito).
- Slug editável e agendamento de publicação (previstos no TCC).
- Botão "Visualizar payload JSON" visível ao autor; esconder em produção exige uma flag `NEXT_PUBLIC_*`.
- Assinatura de organização (bloco próprio, a planejar).

### Bloco de código (2026-12-08, branch `feat/code-block`)

- Feito: componente `code-block` do shadcn (`src/components/ui/code-block.tsx`), cores com Shiki no servidor (`DocumentCode`, saída em `"use cache"` porque o Shiki lê o relógio), seletor de linguagem no editor (`code-block-view.tsx`), 31 linguagens em `src/lib/highlighter.tsx`, títulos h4–h6 (menus "/" e "+", não na barra). Artigo de teste: `/feed_bruno/teste-elementos-e-codigo`.
- Próximos possíveis: nome de arquivo no cabeçalho (atributo novo no nó), linhas destacadas e diff por linha, quebrar linha, "mostrar mais" em blocos longos, cores no próprio editor (`useHighlightedCode` já veio com o componente), abas com o mesmo código em várias linguagens.
- O livro continua sem bloco de código.
- Dossiê já usa o bloco (cores no navegador). O contrato da fatura (`/f/[token]/contrato`) e o contrato público (`/c/[token]`) já usam o bloco novo.

### Formatação e fontes (2026-12-08)

- Espaçamento do lab aplicado nos artigos (globals.css).
- Serifada = Crimson Pro (saiu a EB Garamond); nova tipografia `geometric` = Lexend (API aceita).
- Títulos da serifada (e o título do documento) em DM Serif Display. Parágrafo vazio continua como linha inteira.
- Bloco de código com opções no editor: nome do arquivo, destacar linhas, começar na linha, números on/off, legenda, visual de erro. O editor ainda não pinta as linhas destacadas (só o leitor).

### Enquete num artigo (2026-12-21)

- Desenho em `docs/superpowers/specs/2026-12-21-article-poll-design.md`; todos os estados em `/lab/polls`. A pergunta e as opções ficam no texto (nó `poll`); os votos, na tabela `poll_votes` da API (migração 0056, pendente fora do banco local).
- O resultado aparece para quem votou, para o autor e, com a enquete encerrada, para todos. Antes disso a API nem envia a contagem.
- Limite conhecido: mudar o texto de uma opção mantém os votos dela. O bloco avisa o autor, mas não impede.
- Limite conhecido: uma enquete arrastada para dentro de uma citação ou lista não aparece para o leitor, como o bloco de exercícios. O menu sempre a põe direto no texto.
- Ficou fora: data de término, imagem nas opções, opção "outro" com texto livre, enquete no card do feed e em outros tipos de documento.

### Sandbox executável (ideia futura)

- Referência: https://www.kibo-ui.com/components/sandbox (Sandpack, do CodeSandbox): editor, prévia ao vivo, console e arquivos.
- Uso pensado: bloco "Exemplo executável" só em tutoriais e projetos, um nó novo no editor, carregado quando o leitor clica em executar.
- Antes de testar: peso no navegador, dependência do serviço do CodeSandbox (ou hospedar o bundler), licença, e como guardar os arquivos no JSON do documento.

## Crachás, onboarding e fichas de apps

### Crachás

- Feito em 2026-12-23 (`feat/ground-and-desk`): o crachá classic usa o papel de cada tema (claro, escuro e sépia), e o bloco das iniciais muda junto.
- **Foto:** o classic mostra as iniciais com "foto em breve"; os demais usam `avatarUrl` quando existe. A API já tem upload de imagens; falta ligar ao avatar.
- **Número de membro:** hoje são os 6 primeiros caracteres do id do usuário (`src/app/onboarding/page.tsx`). Não há número sequencial na API.
- **Redes sociais:** `BadgeData.socials` existe, mas a API não tem esse campo; só aparecem no `/lab/badge`. O holo-card não mostra redes.
- **Escolha do modelo:** os modelos (`classic`, `holo`, `holo-card`) só são escolhidos no código. Falta onde a pessoa escolhe e onde o crachá aparece fora do onboarding (perfil, busca de usuários). Para o uso social, os apps no verso vão mudar.
- **Holo-card:** o GIF de brilho (`public/badges/sparkles.gif`) e a imagem de teste (`public/badges/holo-bg.jpg`) vieram de terceiros (CodePen e imgur). Conferir a licença antes de ir para produção. A frente ainda usa `react-parallax-tilt`. Confirmar se o vazamento do desfoque no canto sumiu.
- **Industrial:** sem versão escura. Setor e Nível estão fixos no código, porque a API não tem esses dados.
- **Pastas:** os crachás importam `app-meta`, `corner-brackets` e `FLAT` de `src/components/onboarding/`. Mover para uma pasta comum quando a busca de usuários existir.
- Textos em inglês no holo-card foram traduzidos à mão no componente adaptado; se o heygaia atualizar o original, a adaptação não acompanha.

### Onboarding

- **Apps "em breve":** a lista de quais apps têm telas vem de um atalho no front (`src/components/onboarding/app-meta.ts`). A API não tem esse campo.
- **Configuração interrompida:** se a pessoa fechar a aba durante o "Configurando…", os apps podem ficar ativos sem o onboarding concluído. Ao voltar, o fluxo recomeça e refaz as chamadas (idempotentes, mas não foi testado).
- **Transição de página:** `src/components/animate-ui/components/page-transition.tsx` está instalado e não ligado (ver DESIGN.md).

### Showcase

- O `/components` não tem demo do holo-card, dos crachás poster/factory/ops/spec nem do menu de conta.

## UX geral (`../docs/UX_NOTES.md`)

Abertos: 2.2 (telas em branco enquanto a sessão hidrata), 2.5 (`error.tsx` global), 2.6 (rotas de demonstração em produção), seção 3 (estado de salvamento, rascunho local, publicado vs. alterações), 4.2–4.4, seção 5 (mensagens de erro e 429), seção 6 (reautenticação, códigos de recuperação, sessões, disputas), 7.3 (custo da landing). Parciais: 1.2 (o menu ainda não mostra os apps), 1.4 (mensagens de erro da API ainda em inglês).

## Pré-produção

Vindo de `NEXT_STEPS.md` (migração, 07/11).

- Configurar o deploy (Vercel ou servidor Node) com `NEXT_PUBLIC_API_URL`. Não há export estático: `.github.io` é só o nome do repo.
- Ajustar o CORS e o cookie de refresh do backend para o domínio de produção (`blklight.dev`).
- Ver os alertas do Dependabot e apagar as branches antigas: `prototype`, `content-directories`, `gh-pages` e as do dependabot.
- Decidir se `legacy-content/` vira blog ou é apagado.
- Rotas com `export const instant = false` (`src/app/[username]/page.tsx`, `src/app/[username]/[slug]/page.tsx`, `src/app/org/[orgname]/page.tsx`): converter para `<Suspense>`/`"use cache"` mantendo o 404 (ler `node_modules/next/dist/docs/01-app/02-guides/migrating-to-cache-components.md`). Conferir se ainda existem.
- Avisos do Biome herdados do ascended (`noNonNullAssertion`, `noImgElement`, `noExplicitAny`).
- Levar ao tpl-ui os fixes da migração (theme toggler em Base UI, `useLanguageStore` tipado, temas no ThemeProvider, keyframes do accordion).

## Não verificado

- Tema `book` em todas as telas novas; mobile do command menu, dashboard e editor.
- Onboarding, crachás e navbar (rodada de 21/11) a 390px, no tema livro, com `prefers-reduced-motion` e no Safari. A versão escura do classic sobre o painel Grainient.
- Fichas de apps a 390px com o card virado; o dashboard foi conferido com a resposta da API simulada.

## Ambiente

- O servidor de dev (Turbopack) às vezes para de atualizar o `src/app/globals.css`. Reiniciar o `bun run dev` ou editar o arquivo (não só `touch`) resolve.
- O relógio do WSL2 desta máquina salta cerca de 25 s para a frente por instantes (medido em 2026-12-21). O Next grava a hora da invalidação com `Date.now()` e a compara com outro relógio; num salto, `updateTag` só vale uns 25 s depois e a página pública parece não atualizar. Com o relógio estável, 50 de 50 atualizações apareceram na hora. Não é defeito do código; `wsl --shutdown` pode resolver (não testado).
- A API local aceita 100 requisições por minuto; passar disso (429) pode derrubar a sessão do navegador.
- O Tally (`../../workspace/tally`) está no Next 16.4.2, versão com vulnerabilidade conhecida (o Blklight está em 16.4.6).
- Contas de teste no backend local (e-mail `@example.test`):
  - `editor_check1@example.test`, com o documento publicado "Teste de tipografia";
  - prefixos `cards_check_`, `cards_fix_`, `ff_`, `ffb_`, `badge_`, `tile_`, que podem ser apagadas;
  - `onb_preview` / `Preview#2026` presa no onboarding (`bun run dev:reset-onboarding [username]`);
  - seed do feed: `bun run dev:seed-feed` (autores `feed_ana`, `feed_bruno`, `feed_carla`, senha `Feed#2026seed`).
- Banco local: rascunhos "Sem título" de teste, ORC-001 na organização, convite do admin para o app de faturas.
- O TCC (`docs/TCC - All New Blklight...md`) fica fora do git (8 MB com imagens embutidas).
