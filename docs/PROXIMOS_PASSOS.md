# Próximos passos do Blklight

Escrito em 2026-12-23, com a `main` do front em `a3d7f18` (PR #80) e a API na `main` da mesma data. Reúne o que está aberto em todos os documentos do projeto e diz de onde veio cada item. Nada daqui foi começado.

> Segurança e conta ficam fora desta lista e são acompanhadas à parte.

**Como ler**

- **[código]** conferido no código em 2026-12-23.
- **[doc]** vem de um documento antigo e não foi conferido de novo. Confira antes de começar.
- Tamanho: **P** até um dia, **M** de 1 a 3 dias, **G** uma semana ou mais. Os tamanhos sem documento de origem são estimativa.
- Fontes citadas pela sigla da seção 7.

## 0. Ordem recomendada

1. **Pacote de capas e editor** (seções 2.1 e 2.2).
2. **Exemplo executável** (seção 1.1), com desenho antes. "Revisão do dia" (seção 1.2) é a alternativa mais forte.

O primeiro deploy ainda está distante, por decisão do dono (2026-12-21).

## 1. Funcionalidades novas

Cada uma pede um desenho aprovado antes de começar.

### 1.1 Exemplo executável (G)

- Bloco de código que roda dentro de tutoriais e projetos, carregado quando o leitor clica em executar.
- Estudar antes: peso no navegador, dependência do serviço do CodeSandbox (ou hospedar o empacotador), licença e como guardar os arquivos no documento.
- Continuação natural: rodar as células do Caderno, que hoje só guardam a saída colada.
- Fonte: PEND "Sandbox executável" e "Caderno, fase 1"; CADERNO "Fora da primeira versão".

### 1.2 Revisão do dia (G)

- Fila diária de perguntas com repetição espaçada. Especificação completa em LSPEC, com tarefas L-01 a L-13 (app independente, offline) e M-00 a M-05 (módulo do Blklight). Nada foi feito [código].
- **Atenção:** a especificação é de 2026-11-14, anterior aos tutoriais com exercícios, à avaliação, ao Passaporte e ao Caderno. Rever a ordem das fases e o que reaproveitar antes de seguir as tarefas.
- Depois do MVP: "Explique de volta" e "Trilha por objetivo" (LSPEC seção 11).

### 1.3 Proveniência (G)

- Prova de autoria com versões imutáveis do texto publicado, assinatura da plataforma e âncora pública. Tarefas PLAN B-01 a B-08; desenho em SV seção 4.
- Existe parte da base: a API já exige um app ativo para criar contratos (`requireAppActive`), e os contratos têm selo Ed25519 e carimbo de tempo [código]. As versões de documento não existem [código].

### 1.4 Denúncia e disputa de conteúdo (G)

- Entrada pública, fila de moderação, defesa do autor e antiabuso. Nada existe [código]. Tarefas PLAN C-01 a C-06; SV seção 5; LEGAL seção 3.
- Necessário antes de abrir o cadastro ao público.

### 1.5 Médias

| Item | Fonte |
|---|---|
| **Livros:** aparecer no feed e na busca, curtir, salvar, avisar seguidores, partes (Parte I…), fileiras por categoria na estante | PEND "Retomar aqui" |
| **Crachá:** a pessoa escolher o modelo; número de membro real (depende da API); redes sociais; aparecer na busca de usuários | PEND "Crachás" e "Fase de Leitura" |
| **Votação de novidades** da plataforma. Só faz sentido com público | PEND "Tutoriais e projetos" |
| **Faturas:** envio por e-mail e lembretes, cotação, filtro por período, CSV, gráfico, reordenar itens, revisão de orçamento, fatura recorrente, modelos públicos, ações em lote | FATURAS "Futuro"; PEND "Faturas" |
| **Contratos:** aditivos, contrato recorrente, validar o certificado do PDF, visão da organização, PDF gerado no servidor | CONTRATOS "Fora por agora"; PEND |
| **Avaliação:** correção pelo autor, cronômetro, sorteio de questões, certificado em PDF, credencial, estatísticas para o autor | Desenho da avaliação |
| **Enquete:** data de término, imagem nas opções, opção "outro", enquete no card do feed | Desenho da enquete |
| **Tutorial:** filtro do feed por nível, nível na folha do dossiê, imagem no quiz | PEND "Tutoriais e projetos" |
| **Caderno:** compartilhar páginas, bancos de dados, modelos, uso offline, exportar; "Páginas relacionadas" depende de decidir se textos privados podem ir ao Gemini | CADERNO; PEND |

### 1.6 Ideias distantes

Comentários, notificações, estatísticas de leitura, RSS, equipes, planos pagos e busca por texto completo (ROAD "Future"). O mesmo roteiro cita registro em blockchain, que SV seção 11 recomenda **não** fazer. SV também lista outros itens a evitar por enquanto: verificação por documento, SMS e mensagens abertas a desconhecidos.

## 2. Melhorias menores

### 2.1 Capas e filtros

- **Capa de livro não aceita os filtros prontos:** a API só aceita `none`, `grayscale` e `sepia` (`books.zod.ts`) [código].
- **Dois "Sépia" com o mesmo nome** no seletor de filtros [código].
- **Tamanho das imagens:** nenhum card oferece larguras menores (`srcset`), então o arquivo inteiro é baixado [código].
- **Destaque do feed** marca duas imagens com prioridade alta [código].
- Capa com imagem no livro continua escondida na mesa até o envio guiar o recorte [doc].
- Efeito de filtro da capa ao passar o mouse é ignorado na leitura [doc].
- Fonte: PEND "Feed e cards", "Retomar aqui" e "Fase de Leitura".

### 2.2 Editor e publicação

- Tabela e lista de tarefas não existem no editor [código]. Embed [doc].
- Endereço (slug) editável e agendamento não aparecem na tela de publicar [código].
- Botão que mostra o JSON do documento continua no cabeçalho do editor [código]. Conferir em que condições o autor o vê.
- A alça de bloco some no celular [doc]. Assinatura de organização [doc].
- Fonte: PEND "Editor"; UX seção 3.

### 2.3 Cards, feed e perfil

- A página de organização ainda usa um card próprio (`document-feed-card.tsx`), diferente do feed [código].
- Manchete com filtro ativo pode ter título e aba em cores que brigam [doc].
- Categorias em inglês em alguns pontos, contador dentro do título, células invisíveis na impressão [doc].
- **Posição da aba de tipo escolhida pelo autor:** adiada pelo dono em 2026-12-23.
- Perfil: trabalhos fixados, livros na colagem, listas de seguidores sem paginação, duração da experiência em inglês [doc].
- Fonte: PEND "Feed e cards" e "Conta e perfil".

### 2.4 Trilhas, livros e Caderno

- Trilha: código cortado na lombada com nome de autor longo; estante no celular; textos fixos em português a conferir [doc].
- Livro: todos os capítulos carregam ao abrir; salvar ao trocar de seção falha sem aviso [doc].
- Caderno: atalhos `a`/`b`/`dd`, ajuda com `?`, "+" entre blocos, fixar gavetas, abas no leitor ao lado; apagar imagens de páginas excluídas [doc].
- Fonte: PEND "Retomar aqui" e "Caderno".

### 2.5 Experiência geral

- **Tela de erro geral não existe** (`error.tsx`) [código].
- `/design`, `/examples` e `/masks` continuam abertas em produção; `/lab` e `/components` já ficam só no desenvolvimento [código].
- Seletor de tema em dois lugares: navbar e menu da conta [código]. Falta decidir se os dois ficam.
- Tela em branco enquanto a sessão carrega; mensagens de erro da API em inglês; aviso de muitas tentativas (429) [doc].
- Leitura de autor privado por seguidor aceito devolve 404 [doc].
- Fonte: UX seções 2, 4 e 5; PEND "UX geral" e "Navbar e menu de conta".

## 3. Dívida técnica

- Páginas com `export const instant = false`: faturas, onboarding, Caderno, perfil e leitura, entre outras [código].
- Dois PRs antigos do Dependabot abertos no front: #11 (`minimatch`) e #17 (`sharp`) [código].
- Mais de 60 branches remotas do front já estão na `main` e podem ser apagadas, se o dono quiser. `gh-pages` e as duas do Dependabot não estão [código].
- `/lab/profile-edit` já cumpriu o papel [doc].
- `PageHeader` e o crachá importam peças de pastas de outros recursos [doc].
- Avisos herdados do Biome; levar correções ao `tpl-ui` [doc].
- Licença do GIF e da imagem de teste do holo-card, a conferir antes de produção [doc].
- Fonte: PEND "Pré-produção", "Próximos passos" item 5 e "Crachás"; QFRONT; QAPI.

## 4. Deploy (ainda distante)

1. **Decisões do dono:** hospedagem (DEP-00), domínio e topologia (P0-04), consulta jurídica (P0-12).
2. **Verificação automática nos PRs:** nenhum dos dois repositórios tem [código] (DEP-02, DEP-03).
3. **API:** Dockerfile, banco, configuração, segredos, agendador e backup (DEP-01, DEP-04 a DEP-07, DEP-10 a DEP-12).
4. **Migrações** até a `0057`, com a API publicada antes do front.
5. **Front:** `NEXT_PUBLIC_API_URL`, CORS e cookie para `blklight.dev` (DEP-08).
6. **E-mail** com domínio autenticado (DEP-09). Hoje `FEATURE_EMAIL` vem desligado; o código por e-mail dos contratos nunca foi testado com e-mail real.
7. **Termos, privacidade e política de denúncias:** só existe a estrutura (LEGAL).
8. **Lista final** antes de abrir ao público (DEP-13).

Fontes: PLAN bloco DEP, DEPLOY, LEGAL, PEND "Próximos passos" e "Pré-produção".

## 5. Conferências que faltam

- **Safari, Firefox e celular real** em quase todas as telas: busca com o teclado aberto, troca entre os botões da navbar, Caderno, trilhas, livros e Passaporte.
- **Leitor de tela:** Caderno, trilhas e dossiê.
- **No navegador:** trocar senha, excluir conta, vincular GitHub e Google.
- **Telas:** administração, onboarding, publicar, contratos e faturas depois da mudança de fundo e rodapé; contrato aberto no editor; avaliação com títulos no sumário; tema livro no sumário de tutorial.
- Caderno com muitas páginas e notas; quadro de anotações da trilha no celular; impressora física nas faturas.

Fontes: PEND, em "Não conferido", "Não verificado" e "Próximos passos" item 3; PRs #78 a #80.

## 6. O que os documentos antigos ainda dizem, mas mudou

Conferido no código em 2026-12-23. Os arquivos antigos não foram alterados.

| Documento diz | Situação |
|---|---|
| PEND: os cards ignoram o ponto de foco da capa | Resolvido nos cards do feed: `card-look.ts` usa a posição escolhida |
| PEND: inserir imagem usa `window.prompt` | Resolvido: abre um diálogo próprio |
| PEND: perfil usa um card diferente do feed | Resolvido no perfil; resta a organização |
| PEND "Fase de Leitura": tutorial sem exercícios na leitura e no editor | Resolvido em 2026-12-21 |
| PEND: decidir o destino de `legacy-content/` | A pasta não existe mais no front |
| PEND "Próximos passos": migrações até a `0055` | Agora vão até a `0057` |
| ROAD: fases MVP, Beta e v1.0 | Ficou para trás: livros, trilhas, contratos, faturas e Caderno já existem |
| UX 1.3, 2.1 e 2.4: dashboard, login sem URL, menu da conta | Resolvidos |

## 7. Documentos de origem

Caminhos a partir da pasta que reúne os repositórios. Os que começam por `docs/` existem só na máquina do dono, fora do Git.

| Sigla | Arquivo | Data | Para que serve |
|---|---|---|---|
| PEND | `blklight.github.io/docs/PENDENCIAS.md` | 2026-12-23 | Lista viva do front, a mais atual |
| PLAN | `docs/PLAN.md` | 2026-11-13 | Tarefas de proveniência, disputa e deploy, com critérios de aceite |
| SV | `docs/SECURITY_VISION.md` | 2026-11-13 | Desenho de proveniência e disputa |
| DEPLOY | `docs/DEPLOY.md` | 2026-11-13 | Opções de hospedagem, custos e configuração |
| LEGAL | `docs/LEGAL_OUTLINE.md` | 2026-11-13 | Estrutura de termos, privacidade e denúncias |
| UX | `docs/UX_NOTES.md` | 2026-11-13 | Notas de experiência; parte já resolvida |
| LSPEC | `docs/LEARNING_SPEC.md` | 2026-11-14 | Especificação da "Revisão do dia" |
| LANA | `docs/LEARNING_ANALISE.md` | 2026-11-14 | Análise que deu origem à LSPEC |
| ROAD | `blklight-api/ROADMAP.md` e `blklight-api/docs/ROADMAP.md` | 2026-12-04 e 2026-11-13 | Fases da API; os dois se dizem espelhos, mas são diferentes |
| QAPI | `blklight-api/docs/QUALITY_REPORT.md` | 2026-11-09 | Relatório de qualidade da API |
| QFRONT | `blklight.github.io/docs/QUALITY_REPORT.md` | 2026-11-09 | Relatório de qualidade do front |
| — | `blklight-api/docs/UPLOADS.md` | 2026-12-01 | Envio de imagens |
| — | `blklight-api/_investigation/platform-apps-admin-audit.md` | 2026-11-09 | Auditoria dos apps da plataforma |
| — | `blklight-api/API_REFERENCE.md` | 2026-12-22 | Referência das rotas |
| CADERNO | `blklight.github.io/docs/CADERNO.md` | 2026-12-16 | Decisões do Caderno |
| CONTRATOS | `blklight.github.io/docs/CONTRATOS.md` | 2026-12-09 | Decisões dos contratos |
| FATURAS | `blklight.github.io/docs/FATURAS.md` | 2026-12-08 | Decisões e futuro das faturas |
| — | `blklight.github.io/docs/DOSSIE-PLANO.md`, `DOSSIE-PLATAFORMA.md` e `plano-dossie.md` (na raiz do front) | 2026-11 e 12 | Dossiê e trilhas: plano, levantamento e ideia original |
| — | `blklight.github.io/docs/superpowers/specs/` e `plans/` | 2026-12 | Desenhos aprovados: mesa do livro, mesa da trilha, perfil, tutorial, projeto, enquete, avaliação |
| — | `blklight.github.io/docs/I18N.md` | 2026-12-16 | Como traduzir |
| — | `blklight.github.io/docs/CHAMFER-POP.md` e `enhanced-bento-grid.md` | 2026-12-06 | Notas técnicas de componentes |
| — | `blklight.github.io/PRODUCT.md` e `DESIGN.md` | 2026-12-10 | Produto e sistema visual |
| — | `blklight.github.io/.impeccable/audit/` e `critique/` | 2026-11 e 12 | Críticas do feed e das faturas |
| — | `blklight.github.io/docs/historico/` | 2026-11 | Listas antigas, já absorvidas pelo PEND |
| — | `blklight.github.io/docs/TCC - All New Blklight - Julian Silva da Cunha.md` | — | TCC, origem de slug editável e agendamento; não relido por inteiro para esta lista |
