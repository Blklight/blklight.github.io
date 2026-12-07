# Faturas: decisões e rumo

Orçamentos e faturas (ex-"freelance budget"), branch `feat/invoices`. Atualizado em 2026-11-29.

Estado (2026-11-30): front e API prontos. API em `blklight-api/src/features/invoices` (rotas em `/api/v1/invoices` e `/api/v1/public/invoices/:token`, migração `0027`). Testes: `tests/integration/invoices.test.ts` (API) e `tests/invoices/*` (front e API compartilham `calc`/`rules`/`types`, copiados com aviso no topo).

Modelo: `invoices`, `invoice_clients`, `invoice_brands`. Colunas indexadas só para dono, tipo, status, número, cliente, contrato e token; itens, ajustes, pagamentos, eventos e cópias congeladas ficam em `data` (jsonb), sempre lidos e gravados inteiros numa transação com `FOR UPDATE`. Isso substitui as tabelas filhas (`invoice_items`, `invoice_payments`) do plano original.


Plano original (front e API): `~/.claude/plans/pasted-content-id-accc-vamos-structured-wind-of-ad77b1b5-d20b-413c-af24-4ce2968b0672.md`. Este arquivo registra o que foi decidido depois dele.

## Decisões tomadas

### Dono do documento: perfil ou organização

- Cada orçamento ou fatura pertence a **exatamente um** dono: um perfil (trabalho individual) **ou** uma organização (trabalho da equipe). Nunca aos dois.
- Marca, clientes e numeração também são por dono. Uma organização tem sua própria marca e sua própria sequência (`FAT-001`, `ORC-001`).
- Na organização, só membros com `status = accepted` têm acesso. Proposta de permissões, usando os papéis que já existem (`owner`, `admin`, `member`):
  - `member` cria e edita rascunhos e vê tudo da organização;
  - `owner` e `admin` também enviam, marcam como paga, cancelam, excluem clientes e editam a marca.
- Na tela, um seletor "Pessoal / <organização>" no painel `/invoices`.
- Banco: `owner_profile_id` e `owner_org_id`, os dois anuláveis, com um `CHECK` que exige exatamente um preenchido. Índices pelos dois.

### Desconto e imposto: os dois

- **Desconto** por documento, em `%` ou em valor fixo, aplicado sobre o subtotal dos itens.
- **Imposto ou retenção** por documento: rótulo livre (ex.: "ISS 5%") e percentual.
- Ordem do cálculo (vale para `calc.ts` no front e na API):
  1. subtotal dos itens;
  2. menos o desconto;
  3. mais a contingência (só orçamento), calculada sobre o valor já com desconto;
  4. mais ou menos o imposto, conforme ele seja acrescido ou retido;
  5. total.
- O total congelado no envio (`totalCentsSnapshot`) já inclui tudo isso. O documento mostra cada linha separada.

### Outros itens aprovados

- **Pagamentos parciais e parcelas:**
  - tabela `invoice_payments` (data, valor, forma, nota);
  - status derivado "parcialmente paga";
  - "A receber" = total menos o que já foi pago;
  - parcelas sugeridas no orçamento, ex.: 50% na entrada e 50% na entrega.
- **Termos visíveis no documento:**
  - forma de pagamento, prazo, rodadas de revisão, o que está fora do escopo;
  - um texto padrão na Marca, editável em cada documento;
  - diferente das notas internas, que o cliente nunca vê.
- **Registro de aprovação e histórico:**
  - a aprovação grava o nome digitado, a data e o IP;
  - a recusa aceita um motivo;
  - a linha do tempo registra: criado, enviado, **visto pelo cliente** (primeira abertura do link), aprovado ou recusado, pagamentos, cancelado.
- **Orçamento expirado:** status derivado quando `validUntil` já passou, como já acontece com "vencida". O link deixa de aceitar aprovação.
- **Link público revogável:** desativar ou gerar outro token. O token antigo passa a responder 404.
- **PIX:** QR Code e "copia e cola" (BR Code) gerados a partir da chave PIX da marca e do valor em aberto. Funciona no front, sem API.

## App da plataforma (`platform-apps`)

Faturas é o app `invoices` do catálogo (migração `0029` na API, também no seed).

- **Acesso:** `beta`. Só quem tem convite aceito (`app_invites`) ativa. O onboarding mostra só apps `open`, então o app não aparece lá enquanto for beta.
- **Bloqueio real:**
  - a API exige o app ativo em todas as rotas `/invoices` (403 `APP_NOT_ACTIVE`, via `requireAppActive` em `platform-apps.service.ts`);
  - o front mostra "Ative o app" em `/invoices`;
  - o link do cliente (`/f/[token]` e `/public/invoices/:token`) nunca é bloqueado;
  - em organização, vale a ativação de cada membro.
  - É o primeiro app com bloqueio: os outros podem seguir o mesmo `requireAppActive`.
- **Ativação depois do onboarding:** `/account/apps` (link em `/account` e "Gerenciar apps" no painel inicial). Reaproveita os cards do onboarding e serve para todos os apps.
- **Navegação:** o card do app em "Seus apps" leva à rota inicial definida em `app-meta.ts` (`href`). O menu da barra superior e o ⌘K ficaram de fora.
- **Quando sair do beta:** trocar `access_mode` para `open`. O app passa a aparecer no onboarding sem mudança de código.

## Contratos (vínculo, não cópia)

"Contrato" já é um tipo de documento do editor (`/write/contract`, ver `src/features/documents/document-kinds.ts`). Ele já tem editor, timbre, rodapé, bloco de assinatura e proveniência. As faturas **não** recriam isso: elas **vinculam** um contrato.

- **Termos curtos e contrato não se excluem.** Os termos ficam no próprio orçamento e cobrem o freelancer que não usa contrato. O contrato completo é um documento à parte.
- **Direção do vínculo:**
  - um contrato serve a vários orçamentos e faturas (ex.: contrato mensal com uma fatura por mês);
  - por isso o campo fica na fatura: `contract_document_id`, anulável, com `ON DELETE SET NULL`;
  - se o contrato for apagado, o vínculo some e a fatura continua.
- **Cópia congelada (os documentos não têm tabela de versões):**
  - no envio, a API copia título e HTML do contrato para a fatura (`contract_snapshot`, jsonb: `documentId`, `title`, `html`);
  - o cliente aprova **essa cópia**, mesmo que o contrato seja editado depois;
  - o registro de aprovação guarda o título do contrato aceito.
- **Página pública (`/f/[token]`):**
  - mostra "Contrato vinculado: <título>" com link para lê-lo;
  - quando há contrato, aprovar exige marcar "Li e aceito o contrato".
- **Segurança (regra para a API):**
  - o contrato pode ser privado, e o cliente não tem conta;
  - a rota pública serve **só a cópia congelada** que está na própria fatura, e só enquanto o link estiver ativo;
  - ela nunca lê o documento original, então não dá acesso a edições posteriores nem a outros documentos do dono;
  - revogar o link revoga também essa leitura.
- **Fase posterior:** "Gerar contrato a partir do orçamento" abre o editor no tipo contrato, já com cliente, itens, valores e termos preenchidos.
- **Fora do escopo por agora:** assinatura formal do cliente. O módulo `signatures` atual registra a autoria de quem escreve, não a assinatura de terceiros. Até lá, o registro de aprovação (nome, data, IP, versão) serve de aceite.

## Futuro (anotado, sem data)

- **Divulgar na comunidade:** o card original falava em "divulgar para a comunidade". Ideia: publicar **modelos** de orçamento (itens e horas, sem valores nem cliente) no feed, para outros freelancers usarem como base.
- **Envio por e-mail pela API**, usando o módulo `email` e a fila, mais lembretes de vencimento.
- **Cotação:** converter os totais do painel para a moeda padrão. A API faz o proxy do Frankfurter com cache diário, porque o CSP do front bloqueia a chamada direta.
- **Painel:** filtro por período, exportar CSV, gráfico de recebido por mês.
- **Itens:** reordenar arrastando, unidade por item (h, un, mês), detalhe embaixo do nome.
- **Revisão de orçamento:** marcar a duplicata como v2 do original, usando `sourceQuoteId`.
- **Fatura recorrente** para contratos mensais.
- **Revisão de design** das telas com skill de crítica e auditoria (ver `docs/PENDENCIAS.md`, seção Faturas).
