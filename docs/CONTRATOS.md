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
- Documento: cada parte tem um tipo (`idType`: CPF, CNPJ, RG, Passaporte, Outro) e o número em `taxId`. Só CPF e CNPJ têm os dígitos conferidos, incluindo o CNPJ alfanumérico de 2026. Partes salvas antes dos tipos têm o tipo deduzido do número. Se a parte que assina tiver documento, só esse número assina por ela, seja qual for o tipo. Código em `contracts.tax-id.ts`, com cópia idêntica no front.

## Signatários (migração `0039`, 2026-12-09)

- Cada parte tem um `id` estável, dado pela API ao salvar. As áreas de assinatura guardam esse id; rascunhos antigos guardavam o índice da parte, que ainda é lido.
- Quem assina na plataforma: as partes com área "na plataforma" no texto. Sem nenhuma área assim, assina o contratante, como antes. A lista vai para `snapshot.signers` no envio.
- Tabela `contract_signers`: uma linha por parte que assina, com token próprio e, se a parte tiver uma conta Blklight (`username` nos campos), o perfil dessa conta. O link de cada parte sobrevive aos reenvios; revogar e regenerar valem para todos.
- Parte com conta: só essa conta, logada, assina (`SIGNER_LOGIN_REQUIRED`). Parte sem conta: quem tem o link assina, conferindo o documento. Conta inexistente no envio: `SIGNER_NOT_FOUND`.
- O link do contrato (`public_token`) passou a ser só de leitura (`NOT_A_SIGNER` ao tentar assinar).
- O contrato fica `signed` quando todas as partes da versão assinaram; até lá fica `sent` e o painel mostra "1 de 2 assinaram". Recusar, por qualquer parte, encerra.
- `GET /contracts/to-sign`: contratos esperando a assinatura do usuário logado (aba "Para assinar" em `/contracts`). Sem e-mail ou notificação: o aviso é só o painel.
- Cada área "na plataforma" mostra o carimbo de quem assinou (nome, documento, data) na página do link.

## Selo da plataforma (migração `0040`, 2026-12-09)

- Quando todas as partes de uma versão assinam, ou quando o dono anexa um PDF assinado fora, a API grava um registro em `contract_seals` e o assina com a chave Ed25519 da plataforma (`CONTRACT_SEAL_KEY`).
- O registro guarda título, versão, hash da cópia, data do envio, autor, organização e quem assinou (nome, papel, documento mascarado com só os 4 últimos caracteres, data). No PDF externo guarda nome do arquivo, SHA-256 dos bytes e se tem assinatura digital.
- Código `BLK-XXXX-XXXX-XXXX`, sem 0/O e 1/I para ser lido do papel. A página `/c` mostra o bloco do selo (QR para `/verificar?code=…`, código, data, número de assinaturas). Na impressão, uma folha final "Registro de assinaturas" traz o registro completo com documentos mascarados, o QR e a URL. O QR é SVG gerado no servidor (`qrcode`).
- `/verificar?code=…` (front) e `GET /public/seals/:code` (API): qualquer pessoa confere o registro e se a assinatura bate. `GET /public/seal-keys` publica as chaves públicas para conferir fora da plataforma.
- Chave: só no cofre de segredos. Sem ela, produção não sela (avisa no log); desenvolvimento e testes usam uma chave descartável por execução. Ao trocar a chave, a antiga vai em `CONTRACT_SEAL_RETIRED_KEYS` (pública, SPKI base64) para os selos antigos continuarem válidos.
- O selo prova que a Blklight registrou essas assinaturas assim; não é certificado ICP-Brasil.

## Carimbo de tempo e código por e-mail (migrações `0041` e `0042`, 2026-12-09)

- Carimbo de tempo (RFC 3161): depois de selar, a API manda o SHA-256 do registro canônico para uma autoridade pública (`CONTRACT_TSA_URL`, padrão `http://timestamp.digicert.com`; o FreeTSA estava fora do ar e respondia 500). O token volta inteiro em `contract_seals.timestamp`. HTTP basta: o token é assinado pela autoridade.
- A autoridade fora do ar não segura o selo: o carimbo fica pendente e cada leitura do selo tenta de novo, até 5 vezes (`timestamp_tries`). Variável vazia desliga.
- `/verificar` mostra a data do carimbo e baixa o `.tsr`. Conferência fora da plataforma: `openssl ts -verify -in BLK-….tsr -token_in -digest <sha256 do registro canônico> -CApath /etc/ssl/certs` (testado com a DigiCert: OK).
- Código por e-mail: opção por parte no painel ("Pedir código por e-mail antes de assinar"), só aparece com o e-mail ligado (`emailCodeAvailable`). Enviar com a opção marcada e o e-mail desligado falha (`EMAIL_UNAVAILABLE`).
- `POST /public/contracts/:token/code` manda 6 dígitos para o e-mail da parte na hora (`sendEmailNow`, não espera a fila de 10 min). Vale 10 minutos, um pedido por minuto, 5 tentativas. Só o hash fica no banco, em `contract_sign_codes` (fora do `data`, para a tentativa errada contar mesmo com o rollback da assinatura).
- A assinatura e o selo guardam `emailVerified` com o e-mail mascarado.
- Ainda não testado de ponta a ponta com e-mail real: o envio está desligado no dev. Os testes de integração cobrem o fluxo com o envio simulado.

## Documento mascarado (2026-12-09)

- A identificação das partes (cabeçalho, texto e o "DOCUMENTO:" de cada área) mostra o número completo: faz parte do contrato.
- O que vem da assinatura mascara, deixando só os 4 últimos caracteres: o carimbo na área, as linhas "Assinado por" do `/c`, o selo e a folha de registro (`src/features/contracts/mask.ts`, igual ao da API).

## Papel e impressão (2026-12-09)

- Contrato usa papel liso: sem cor, textura ou grão de papel. No editor, o design do contrato só tem Fonte e Cabeçalho e rodapé; uma cor de papel já salva no estilo é ignorada na tela e na leitura.
- Impressão: folha branca pura de ponta a ponta (`@page { margin: 0 }`, margem interna repetida por página), fundos impressos sem a opção "gráficos de segundo plano" (`print-color-adjust: exact`), texturas ladrilhadas viram tom liso.
- Área de assinatura sem parte (modos "À mão" e "Externa"): rótulo, nome e documento são digitados na própria área (atributos `label`, `name`, `document` do nó, até 200 caracteres); o que ficar vazio sai `____` para preencher à mão. Caso típico: testemunhas que assinam no papel. A área "Na plataforma" continua exigindo uma parte cadastrada.
- O painel Contrato cria o id da parte ao adicioná-la (a API aceita esse id, recusa repetido e ainda gera um para partes sem id). As partes não salvas já aparecem no seletor das áreas e sobrevivem a fechar e reabrir o painel; somem ao recarregar a página sem salvar.
- Contrato fica fora do publisher: escrito em `/contracts/new` e `/contracts/[id]/edit`, nunca publicado (a API responde 400), fora de `/write`, do painel do dashboard e do seletor do dossiê. No editor, Publicar dá lugar a Enviar e ao link para o painel.
- A aba Temas aplica fonte e cabeçalho nos contratos, nunca a cor ou a textura do papel (`applyTemplateToDocument(…, { plainPaper })`).
- O contrato de um orçamento ou fatura (`/f/[token]/contrato`) usa o mesmo papel do `/c` (`ContractPaper`): a fatura congela também estilo, autor, organização e campos do contrato no envio. Faturas enviadas antes só têm o texto e saem sem partes nem timbre.
- O site inteiro imprime no tema claro: o `ThemeProvider` tira `dark`/`book` do `<html>` no `beforeprint` e devolve no `afterprint`.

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
