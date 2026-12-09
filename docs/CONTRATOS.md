# Contratos: decisões e estado

Branch `feat/contracts` no front e na API. Atualizado em 2026-12-08. O vínculo com orçamentos e faturas continua em `docs/FATURAS.md`, seção "Contratos (vínculo, não cópia)".

## Decisões do dono (2026-12-08)

- Um contrato é um documento do tipo `contract`. Ele pode ir junto de um orçamento ou fatura, ou ser enviado sozinho, com link, cópia congelada e aceite próprios.
- O cliente assina digitando nome e documento e marcando o aceite. A API grava data, IP, navegador e o SHA-256 da cópia. É uma assinatura eletrônica simples.
- Para quem prefere assinar com certificado: o cliente baixa o PDF (impressão do navegador) e assina fora, por exemplo no assinador do gov.br. O dono depois anexa o PDF assinado.
- O painel fica em `/contracts`, fora do app Faturas, e não depende dele estar ativo.
- O documento continua editável depois de assinado. A assinatura vale para a cópia (hash). O painel avisa "editado após a assinatura", e reenviar cria uma versão nova.

## Modelo (API, `src/features/contracts`, migrações `0037` e `0038`)

- Tabela `contracts`, uma linha por documento (`document_id` único). Colunas:
  - `status`: `draft`, `sent`, `signed` ou `declined`;
  - `public_token`;
  - `version`;
  - `data` (jsonb, lido e gravado inteiro com `FOR UPDATE`).
- Acesso: só quem escreveu o documento, que é a mesma regra da edição de documentos. Qualquer outra pessoa recebe 404.
- O `data` guarda:
  - `fields`: partes (contratada, contratante, testemunha), valor, moeda, forma de pagamento, início, fim e prazo para assinar;
  - `snapshot`, congelado no envio: título, conteúdo (TipTap JSON), estilo do documento (timbre, rodapé, papel), autor e organização (para os marcadores do timbre), campos, hash, versão e data;
  - `signatures`, `external` (PDFs assinados fora), `viewedAt` e `events`.
- `contract_files` guarda os PDFs assinados fora em `bytea`, não no bucket público: eles levam CPF/CNPJ. Só o autor baixa.
- Valores derivados na resposta:
  - `expired`: enviado, ainda sem assinatura, com `signBy` vencido;
  - `outdated`: o hash do documento atual é diferente do hash da cópia.
- Hash: SHA-256 de JSON canônico (chaves ordenadas) de título, conteúdo e campos.
- Documento: cada parte tem um tipo (`idType`: CPF, CNPJ, RG, Passaporte, Outro) e o número em `taxId`. Só CPF e CNPJ têm os dígitos conferidos, incluindo o CNPJ alfanumérico de 2026. Partes salvas antes dos tipos têm o tipo deduzido do número. Se o contratante tiver documento, só esse número assina, seja qual for o tipo. Código em `contracts.tax-id.ts`, com cópia idêntica no front.

## Rotas

- Rotas com sessão:
  - `GET /contracts`;
  - `GET|PUT /contracts/:documentId` (campos);
  - `POST .../send`;
  - `POST .../link` (`revoke` ou `regenerate`);
  - `POST .../external` (multipart com o PDF);
  - `GET .../external/:fileId`.
- Rotas públicas:
  - `GET /public/contracts/:token` não tem efeito colateral: o front renderiza no servidor, sem sessão;
  - `POST .../seen` registra a primeira visita. Visitas do autor não contam;
  - `POST .../sign { name, taxId, accept, hash }`;
  - `POST .../decline { hash, reason }`.
  - O `hash` é o da cópia que o cliente leu. Se o autor reenviar no meio, a assinatura falha com `STALE_COPY`.
- Faturas: no envio, se o contrato vinculado já estiver assinado e o documento ainda bater com a cópia assinada, `contractSnapshot.signature` é preenchido. Nesse caso o cliente aprova o orçamento sem o "Li e aceito".

## Front

- Aba "Contrato" no editor, só em documentos do tipo contrato (`ContractFieldsPanel`). Para clientes das faturas, ela tem "Importar cliente das faturas", que só aparece com o app ativo.
- `/c/[token]`: página do cliente, renderizada no servidor. Mostra papel, timbre, partes, valores, texto com o bloco de código novo e o rodapé com versão e hash. Tem também o formulário para assinar ou recusar e o botão "Baixar PDF" com a dica do gov.br.
- `/f/[token]/contrato`: o contrato congelado na fatura, numa página própria. Em `/f/[token]`, a caixa com rolagem virou o link "Ler o contrato".
- `/contracts`: painel com:
  - estado (rascunho, enviado, visto, assinado, recusado, prazo vencido);
  - aviso de edição depois do envio;
  - enviar e reenviar (pede confirmação quando já está assinado);
  - copiar, abrir, revogar e gerar o link;
  - anexar o PDF assinado;
  - histórico.
- Orçamento e fatura em rascunho: "Gerar contrato a partir deste documento" (`contractFromInvoice`). Cria o documento com partes, objeto (itens), valor, termos e prazo, grava os campos, vincula e abre o editor.

## Fora por agora

- Rubrica desenhada.
- Código por e-mail.
- Várias contrapartes assinando.
- Envio por e-mail.
- Contrato recorrente.
- Aditivos.
- Validar o certificado do PDF assinado: hoje só há o aviso "sem assinatura digital detectada" quando falta `/ByteRange`.
- Contratos de organização: só quem escreveu o documento os vê e envia, como na edição. A organização não tem visão compartilhada.
- O contrato da fatura (`/f/[token]/contrato`) não leva o papel nem o timbre, porque a fatura guarda só título e texto.
- No PDF impresso, os ícones do bloco de código aparecem. O componente é do shadcn (`src/components/ui/code-block.tsx`).
