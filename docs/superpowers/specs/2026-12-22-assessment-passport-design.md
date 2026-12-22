# Tutorial como avaliação e Passaporte

## Context

Hoje o tutorial é só treino: tentativas livres, acerto mostrado na hora, nada fica registrado como resultado. O dono quer uma versão que valha nota. Cada tutorial avaliado vira um **accordion colorido**, inspirado no `permit-card` do Lumen (`~/personal/lumen/components/documents/templates/permit-card.tsx`), e o conjunto deles forma o **Passaporte** da pessoa.

### Decisões do dono (2026-12-22)

| Ponto | Escolha |
|---|---|
| Accordion | O bloco colorido com nota e infos e a faixa do pé, na mesma cor, abrem e fecham em volta do miolo |
| Miolo | Infos do material, nota e pontos de melhoria |
| Item | Um tutorial inteiro |
| Passaporte | Coleção da pessoa: todas as avaliações que ela fez |
| Correção | Automática, pelo quiz. A prática não conta |
| Origem | O autor marca o tutorial como avaliação, e ele deixa de ser treino |
| Tentativas | Pode refazer depois de um prazo. Vale a melhor nota, com o número de tentativas à vista |
| Quem vê | Privado. A pessoa escolhe o que aparece no perfil |
| Nota | Letra enorme (S, A, B, C, D, E, F) com a porcentagem ao lado; a cor vem da letra |

### Escolhas minhas, para o dono conferir

- **Peso por nível:** iniciante vale 1, intermediário 2, avançado 3. A porcentagem é a de pontos obtidos.
- **Faixas:** S a partir de 95, A 85, B 75, C 65, D 50, E 30, F abaixo disso.
- **Prazo para refazer:** 7 dias, igual para todos.
- **Mínimo de 5 questões de quiz.** Com menos, uma única resposta muda a nota em mais de 20 pontos.
- **Depois de entregar**, a pessoa vê o que acertou e errou e a explicação da opção que marcou. A resposta certa não é revelada, porque as questões se repetem na próxima tentativa.
- **Assunto por questão** (campo novo, opcional): é o que permite dizer "melhore em: efeitos". Sem ele, o ponto de melhoria mostra a própria questão.
- **Com consulta e sem cronômetro:** o texto do tutorial continua aberto ao lado.
- **O perfil público nunca mostra** erros, respostas ou pontos de melhoria. Só material, nota, data e tentativas.
- **O Passaporte é uma aba do perfil**, sem página própria e sem nota geral.
- **O autor não faz a própria avaliação.**
- **Fora desta versão:** correção pelo autor, cronômetro, sorteio de questões, certificado em PDF, credencial que libera conteúdo, estatísticas para o autor, avaliação de projeto, artigo ou livro.

## Desenho

```
PASSAPORTE (aba do perfil)
┌ foto · nome · @usuário · desde 2026 ───────┐
│                                            │
│ ▓▓ React: estado e efeitos       A   88% ▓ │  fechado: a faixa fica colada no bloco
│ ▓▓ por Bruno · 22/12/2026                ▓ │
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ │
│                                            │
│ ▓▓ SQL na prática                C   67% ▓ │  aberto
│ │ Sobre o material: autor, nível, data   │ │
│ │ Nota por nível: iniciante 4/4 ...      │ │
│ │ Pontos de melhoria: JOIN, índices      │ │
│ │ [Refazer em 5 dias]  [x] No perfil     │ │
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ │  a faixa desceu e fecha o item
└────────────────────────────────────────────┘
```

Na leitura, os exercícios abrem na mesma coluna de hoje. A pessoa responde na ordem que quiser, troca respostas à vontade, entrega tudo de uma vez e vê ali o seu accordion já aberto.

## Execução

Branch `feat/assessment` nos dois repositórios, a partir da `main`. Um commit por etapa. Push, PR e merge só a pedido.

### 0. Registro
Este desenho em `docs/superpowers/specs/2026-12-22-assessment-passport-design.md`.

### 1. O accordion no lab, com parada para o dono
- `src/components/assessment/graded-item.tsx`, sobre `components/ui/accordion.tsx` (Base UI), sem editar o arquivo gerado. Usa a textura `background-texture` já existente.
- `src/features/assessment/grade.ts`: porcentagem para letra, e letra para cor. Partir das cores do Lumen e corrigir o contraste do texto onde falhar.
- `src/components/assessment/passport.tsx`: o papel com os dados da pessoa e a lista.
- `/lab/assessment` com dados fixos: as sete letras, fechado e aberto, dono e visitante, vazio, título longo; claro, escuro, livro e 320px.
- **Parar aqui e mostrar.** O dono quer lapidar o funcionamento do accordion. API e telas reais só começam depois do aceite dele.

### 2. API (`../blklight-api`), pasta nova `src/features/assessments/`
- **Migração 0057:**
  - `documents.is_assessment` (booleano, padrão falso);
  - tabela `assessment_results`, única por pessoa + documento: melhor porcentagem, `attempts` em JSON, data da última entrega e `is_public` (padrão falso).
- Cada tentativa guarda uma cópia do título, das questões, da opção marcada e da explicação. Mudar ou apagar questões depois não altera notas antigas.
- **Rotas:**
  - `PUT /documents/:id/assessment` com `{ enabled }`: só o autor de um tutorial. Responde 409 se alguém já respondeu exercícios ou entregou: quem treinou já viu as respostas, e notas dadas não podem virar treino.
  - `GET /documents/:id/assessment`: meu resultado e a data em que posso refazer.
  - `POST /documents/:id/assessment/attempts` com todas as respostas. Recusa: autor, menos de 5 questões, prazo não vencido, questões diferentes das atuais (409, para recarregar). Sem resposta conta como erro. A linha é travada na transação, para dois envios juntos não valerem por dois.
  - `GET /profiles/:username/passport`: a pessoa recebe tudo; os outros, só o que é público, sem os detalhes. Respeita perfil privado (`canViewAuthor`) e omite do público o tutorial que não está mais publicado ou cujo autor é privado.
  - `PATCH /passport/:documentId` com `{ isPublic }`.
- **Fechar o vazamento de respostas** em `tutorial-exercises.service.ts`: numa avaliação, `submitAnswer` recusa, e `getExercises` nunca devolve gabarito a quem não é o autor.
- `quizExerciseDataSchema` ganha `topic` opcional (até 60 caracteres; fica no JSON, sem migração).
- `isAssessment` no documento e nos cards, nos mesmos quatro lugares de `exerciseLevels` e nos schemas de resposta das rotas.
- `API_REFERENCE.md` e `tests/integration/assessments.test.ts`.

### 3. Para o autor
- `exercises-author-panel.tsx`: chave "Vale nota", com aviso do que muda, quantas questões faltam para 5 e se há práticas, que não aparecem numa avaliação.
- `exercise-editor.tsx`: campo "Assunto" no quiz.

### 4. Para o leitor
- `src/features/assessment/{api,queries}.ts` e `src/components/assessment/assessment-panel.tsx`, na moldura `ExercisesFrame`. As opções usam a mesma base do quiz (`Questionnaire`), sem veredito.
- "Entregar" avisa quantas ficaram sem resposta e pede confirmação. As respostas ficam guardadas no aparelho até a entrega, para uma recarga não apagar tudo.
- Estados: visitante (login e volta), autor, em andamento, entregue, à espera do prazo, menos de 5 questões e falha no envio sem perder as respostas.
- Vale nos três leitores: página pública (`tutorial-reader.tsx`), trilha e Caderno (`with-exercises.tsx`). `PracticeBlock` troca "Praticar" por "Fazer avaliação" ou pela nota.
- Etiqueta "Avaliação" no card do feed.

### 5. Passaporte no perfil
- Aba nova em `profile-view.tsx` (`TABS`) e `use-tab-counts.ts`. O visitante só vê a aba quando há item público; a pessoa sempre vê a sua, com a chave "No perfil" em cada item.

### 6. Fechamento
Textos em `pt-br`, `en-us` e `es-419`; `bun run gen:api`; `docs/PENDENCIAS.md` com o que ficou fora; memória.

## Riscos

- **A nota não é prova de identidade.** A avaliação é com consulta, e nada impede ajuda de fora ou uma segunda conta. Serve para estudo, não como certificação.
- **As questões se repetem ao refazer.** O prazo e a resposta certa escondida reduzem o efeito, mas não o eliminam.
- **Ordem de publicação:** API e migração 0057 antes do front.

## Verificação

- **API:** `npx tsc --noEmit`, `npm run db:migrations:check`, `npm test`. Casos: pesos e limites das faixas, prazo, dois envios juntos, gabarito nunca devolvido, treino recusado numa avaliação, marcar e desmarcar com respostas existentes, questão editada depois da nota, passaporte visto por dono, visitante e seguidor de perfil privado.
- **Front:** `bun run typecheck`, `lint`, `test` e `build`. Testes por papéis/aria: accordion pelo teclado, entregar com questões em branco, falha no envio, prazo, visitante, chave "No perfil".
- **Navegador**, com as contas de `.dev-accounts.md`:
  1. criar um tutorial, marcar "Vale nota", publicar;
  2. fazer com outra conta, recarregar no meio, entregar e conferir a nota à mão;
  3. abrir o Passaporte, mostrar um item no perfil e conferir como visitante;
  4. fazer a avaliação dentro de uma trilha e no Caderno;
  5. conferir na resposta da API que o gabarito não aparece;
  6. 320px, 390px e 1440px; claro, escuro e livro; movimento reduzido.
