# Projeto: ficha e pranchas, fora do papel

## Intenção

O tipo muda o que o leitor faz: no artigo ele lê, no tutorial pratica, no **projeto observa**. Hoje o projeto é o mesmo documento do artigo, com outra cor. Ele passa a ser uma vitrine: uma capa com a ficha técnica e pranchas na largura da tela.

## Decisões do dono (2026-12-21)

- **Fora do papel.** O projeto não usa o papel de 48rem: abre numa página de vitrine, em largura total. O papel fica para artigos e tutoriais. Perde grifos e notas de margem.
- **Pranchas dentro do documento (abordagem A).** A prancha é um bloco do editor: uma faixa de título que abre a seção e vale até a próxima faixa. Mesmo editor, salvamento e publicação; muda a leitura.
- **Carrossel** só como "tira rolável" (imagens lado a lado, com encaixe), sem setas nem troca automática. Clicar numa imagem abre ela grande, passando pelas outras.
- Exemplos para testar o desenho: o próprio Blklight (design e código), uma série de cartazes (gráfico) e um estudo de caso de UX (processo).

## Abordagens consideradas

| Abordagem | Resultado |
|---|---|
| **A. Pranchas como blocos no documento** | Escolhida: reaproveita editor, salvamento e publicação. Reordenar é mover blocos no texto. |
| B. Pranchas salvas uma a uma (como as seções do livro) | Descartada: duplica editor e salvamento, bem mais trabalho. |
| C. Formulário montador (como no `all-new-blklight`) | Descartada: o texto ficaria numa caixa, fora do editor do Blklight. |

## Desenho

- **Capa:** rótulo do tipo, título, resumo, imagem de capa e a **ficha técnica** (papel, ano, stack/ferramentas, cliente, status, links). A ficha fica num campo próprio do documento (coluna JSON nova na API), para o card do feed e a busca poderem usar.
- **Prancha:** faixa + blocos.
  - Faixa com escolhas curtas, guardadas como configuração (nunca HTML): tom (tintas do Blklight, tinta ou papel), imagem com véu opcional, alinhamento (esquerda ou centro), altura (baixa ou alta).
  - Blocos existentes: texto, código, imagem, citação.
  - Blocos novos: galeria (2 colunas, 3 colunas ou tira rolável), legenda, número em destaque, citação de usuário.
- Fora agora: vídeo, embed, demonstração que roda.

## Execução

1. Lab `/lab/project` com os três exemplos em dados fixos. **Parar para o dono aprovar o visual.**
2. API: coluna da ficha; validação.
3. Leitura: nó `plate` e blocos novos no documento; a rota pública usa a vitrine quando o tipo é projeto.
4. Editor: inserir faixa e blocos, editar a faixa e a ficha.

## Deixado ao construtor

Medidas, tipografia e comportamento no celular, dentro do DESIGN.md (brutalismo controlado, grade de 1px, cores por tipo: projeto é magenta).

## Revisão do dono (2026-12-21)

- A ficha técnica usa a estética do sumário do leitor (`ContentsPanel`: papel com grão, rótulos mono, placa gravada), não o formato.
- Títulos e texto das pranchas seguem a tipografia dos artigos: a fonte do documento e as regras de `.doc-prose`.
- Cor chapada não vira regra: faixa e corpo da prancha levam `background-texture` por padrão (`texture`, desligável).
- Em telas largas, dois blocos podem ficar lado a lado (`PlateColumns`), como o texto e seu código.
- Sem rolagem horizontal: a série de imagens usa o carrossel do shadcn (Embla), com contador e botões.
- Capturas de tela podem vir numa moldura: navegador (Safari), iPhone ou Android, do Magic UI.

- Na interface, as partes do projeto se chamam **Seções** (pedido do dono, 2026-12-21); "prancha" e `Plate` ficam só como nome interno no código.

## Construído (2026-12-21)

- API (`feat/project-sheet`): coluna `documents.project_sheet` (migração `0055`), validada no create/update, devolvida no documento completo e no do autor.
- Leitura: nós `plate`, `plateGallery`, `plateStats`, `plateQuote`, `plateColumns`/`plateColumn` (`src/features/project/project-nodes.ts`); `projectSections` corta o documento em cada faixa e limpa os atributos na leitura; a rota pública usa `ProjectReader` quando o tipo é projeto.
- Editor: os blocos entram pelo "/" e pelo "+" (grupo Projeto); a faixa se edita no lugar (título, cor, alinhamento, altura, textura, imagem); galeria com envio, endereço, ordem, descrição, legenda, arranjo e moldura; a ficha fica no papel, sob o título, e é limpa ao salvar.
- Editor como vitrine (aprovado pelo dono no lab `/lab/project/editor`, depois ligado em `/edit`): sem papel, timbre nem abas de design. Título e resumo se escrevem na capa, a ficha fica no painel ao lado, a capa aparece inteira, o índice de seções leva a cada faixa e termina em "+ Seção" (repetido no fim da página). Cada bloco selecionado mostra uma barra flutuante com suas escolhas: abaixo da faixa, da citação e dos números; presa no alto, sobre a galeria. A barra fixa do topo traz tipo, estado, fonte, salvamento e as ações de sempre.
- Fora por enquanto: imagem da galeria por arrastar e soltar, vídeo e embed, contagem de palavras no editor do projeto.
