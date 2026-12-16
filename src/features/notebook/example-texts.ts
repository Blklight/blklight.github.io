import type { Language } from "@/store/useLanguageStore";
import type { ExampleText } from "./example";

/** The pages themselves, not interface text: copied into the notebook once, then the person's to edit. Loaded on demand. */
export const EXAMPLE_TEXTS: Record<Language, ExampleText> = {
  "pt-br": {
    titles: {
      start: "Comece por aqui",
      blocks: "Blocos e células",
      links: "Ligar páginas",
      reading: "Guardar o que você lê",
    },
    start: {
      intro:
        "Este é um caderno de exemplo, feito com as mesmas ferramentas que você vai usar. Mude o que quiser e, quando não precisar mais dele, arquive esta página: as outras saem junto.",
      howTitle: "O básico",
      how: [
        "Só você vê as suas páginas. Nada daqui é publicado.",
        "O texto é salvo sozinho enquanto você escreve.",
        "A aba **Páginas**, na borda esquerda, mostra todas as páginas e a busca. Arraste uma página para mudar a ordem ou colocar dentro de outra.",
        "A aba **Anotações**, na borda direita, mostra o sumário, as notas, as ligações e as fontes da página aberta.",
      ],
      insideTitle: "Páginas dentro de páginas",
      inside:
        "Os cartões abaixo são páginas guardadas dentro desta. Abra cada uma para ver uma parte do caderno.",
      note: [
        "Experimente",
        "Crie uma página sua: abra a aba Páginas e escolha Nova página.",
      ],
    },
    blocks: {
      intro:
        "O texto funciona como em qualquer editor. O resto da página é feito de blocos.",
      insert: [
        "Digite `/` em uma linha vazia para escolher um bloco: título, lista, citação, imagem, código, nota ou página.",
        "Se preferir o mouse, use o **+** que aparece na linha vazia.",
      ],
      note: [
        "Isto é uma nota",
        "Serve para lembretes e dúvidas. Troque a cor no menu da nota, no canto dela.",
      ],
      cellsTitle: "Células e teclado",
      cells: [
        "Notas, códigos, citações, imagens e cartões são células: dá para mover, duplicar e apagar cada uma inteira.",
        "`Esc` seleciona a célula. `↑` e `↓` passam para a vizinha, e `Enter` volta para dentro.",
        "`Alt` com `↑` ou `↓` muda a célula de lugar.",
      ],
      codeTitle: "Código com resultado",
      code: "O caderno não executa código. Rode onde preferir e cole o resultado, texto ou imagem, na saída do bloco. `Ctrl+Enter` leva até ela.",
      codeCaption: "Média de três notas",
    },
    links: {
      intro:
        "Digite `[[` e o nome de uma página para apontar para ela. Esta frase aponta para [[blocks]].",
      try: "Se a página ainda não existe, o mesmo menu cria uma com o nome digitado. Se ela mudar de nome, a ligação acompanha.",
      backTitle: "O caminho de volta",
      back: "Abra a aba **Anotações** e escolha **Ligações** para ver quem aponta para a página aberta. A página [[reading]] aponta para esta.",
      graph:
        "Na aba **Páginas**, o primeiro ícone do topo abre o grafo, com todas as ligações do caderno.",
    },
    reading: {
      intro:
        "Um trecho de um artigo da plataforma pode virar um bloco do seu caderno, com o título e o autor.",
      steps: [
        "Abra um artigo e selecione um trecho.",
        "Escolha **Enviar ao caderno** e a página onde guardar.",
        "No caderno, **Abrir no trecho** mostra o artigo ao lado, no ponto certo, enquanto você escreve.",
      ],
      marksTitle: "O que você já marcou",
      marks:
        "Os trechos que você marca ou comenta durante a leitura ficam em **Notas de leitura**, o segundo ícone do topo da aba **Páginas**. De lá, leve cada um para uma página.",
      articleTitle: "Da página para o artigo",
      article:
        "Quando uma página estiver madura, **Virar artigo** cria um rascunho com uma cópia dela. A página continua privada. Para juntar as ideias antes, veja [[links]].",
    },
  },
  "en-us": {
    titles: {
      start: "Start here",
      blocks: "Blocks and cells",
      links: "Linking pages",
      reading: "Keeping what you read",
    },
    start: {
      intro:
        "This is an example notebook, made with the same tools you will use. Change anything you like and, when you no longer need it, archive this page: the others go with it.",
      howTitle: "The basics",
      how: [
        "Only you can see your pages. Nothing here is published.",
        "Your text is saved as you write.",
        "The **Pages** tab, on the left edge, shows every page and the search. Drag a page to reorder it or put it inside another.",
        "The **Notes** tab, on the right edge, shows the open page's outline, notes, links and sources.",
      ],
      insideTitle: "Pages inside pages",
      inside:
        "The cards below are pages kept inside this one. Open each to see a part of the notebook.",
      note: [
        "Try it",
        "Make a page of your own: open the Pages tab and choose New page.",
      ],
    },
    blocks: {
      intro:
        "Text works as in any editor. The rest of a page is made of blocks.",
      insert: [
        "Type `/` on an empty line to pick a block: heading, list, quote, image, code, note or page.",
        "If you prefer the mouse, use the **+** that shows on an empty line.",
      ],
      note: [
        "This is a note",
        "Good for reminders and questions. Change its color in the note's menu, in its corner.",
      ],
      cellsTitle: "Cells and keyboard",
      cells: [
        "Notes, code, quotes, images and cards are cells: each one can be moved, duplicated or deleted whole.",
        "`Esc` selects the cell. `↑` and `↓` go to the next one, and `Enter` goes back inside.",
        "`Alt` with `↑` or `↓` moves the cell.",
      ],
      codeTitle: "Code with its result",
      code: "The notebook does not run code. Run it wherever you like and paste the result, text or image, in the block's output. `Ctrl+Enter` takes you there.",
      codeCaption: "Average of three grades",
    },
    links: {
      intro:
        "Type `[[` and a page's name to point to it. This sentence points to [[blocks]].",
      try: "If the page does not exist yet, the same menu creates one with the name you typed. If it is renamed, the link follows.",
      backTitle: "The way back",
      back: "Open the **Notes** tab and choose **Links** to see what points to the open page. The page [[reading]] points to this one.",
      graph:
        "In the **Pages** tab, the first icon at the top opens the graph, with every link in the notebook.",
    },
    reading: {
      intro:
        "A passage from an article on the platform can become a block in your notebook, with its title and author.",
      steps: [
        "Open an article and select a passage.",
        "Choose **Send to notebook** and the page to keep it on.",
        "In the notebook, **Open at passage** shows the article beside your page, at the right spot, while you write.",
      ],
      marksTitle: "What you have already marked",
      marks:
        "Passages you mark or comment on while reading are in **Reading notes**, the second icon at the top of the **Pages** tab. From there, take each one to a page.",
      articleTitle: "From page to article",
      article:
        "When a page is ready, **Turn into article** creates a draft with a copy of it. The page stays private. To connect your ideas first, see [[links]].",
    },
  },
  "es-419": {
    titles: {
      start: "Empieza aquí",
      blocks: "Bloques y celdas",
      links: "Enlazar páginas",
      reading: "Guardar lo que lees",
    },
    start: {
      intro:
        "Este es un cuaderno de ejemplo, hecho con las mismas herramientas que vas a usar. Cambia lo que quieras y, cuando ya no lo necesites, archiva esta página: las otras salen con ella.",
      howTitle: "Lo básico",
      how: [
        "Solo tú ves tus páginas. Nada de aquí se publica.",
        "El texto se guarda solo mientras escribes.",
        "La pestaña **Páginas**, en el borde izquierdo, muestra todas las páginas y la búsqueda. Arrastra una página para cambiar el orden o ponerla dentro de otra.",
        "La pestaña **Notas**, en el borde derecho, muestra el índice, las notas, los enlaces y las fuentes de la página abierta.",
      ],
      insideTitle: "Páginas dentro de páginas",
      inside:
        "Las tarjetas de abajo son páginas guardadas dentro de esta. Abre cada una para ver una parte del cuaderno.",
      note: [
        "Pruébalo",
        "Crea una página tuya: abre la pestaña Páginas y elige Nueva página.",
      ],
    },
    blocks: {
      intro:
        "El texto funciona como en cualquier editor. El resto de la página está hecho de bloques.",
      insert: [
        "Escribe `/` en una línea vacía para elegir un bloque: título, lista, cita, imagen, código, nota o página.",
        "Si prefieres el mouse, usa el **+** que aparece en la línea vacía.",
      ],
      note: [
        "Esto es una nota",
        "Sirve para recordatorios y dudas. Cambia el color en el menú de la nota, en su esquina.",
      ],
      cellsTitle: "Celdas y teclado",
      cells: [
        "Notas, códigos, citas, imágenes y tarjetas son celdas: cada una se puede mover, duplicar o borrar entera.",
        "`Esc` selecciona la celda. `↑` y `↓` pasan a la vecina, y `Enter` vuelve adentro.",
        "`Alt` con `↑` o `↓` cambia la celda de lugar.",
      ],
      codeTitle: "Código con resultado",
      code: "El cuaderno no ejecuta código. Ejecútalo donde prefieras y pega el resultado, texto o imagen, en la salida del bloque. `Ctrl+Enter` te lleva hasta ella.",
      codeCaption: "Promedio de tres notas",
    },
    links: {
      intro:
        "Escribe `[[` y el nombre de una página para apuntar a ella. Esta frase apunta a [[blocks]].",
      try: "Si la página aún no existe, el mismo menú crea una con el nombre escrito. Si cambia de nombre, el enlace la sigue.",
      backTitle: "El camino de vuelta",
      back: "Abre la pestaña **Notas** y elige **Enlaces** para ver quién apunta a la página abierta. La página [[reading]] apunta a esta.",
      graph:
        "En la pestaña **Páginas**, el primer ícono de arriba abre el grafo, con todos los enlaces del cuaderno.",
    },
    reading: {
      intro:
        "Un fragmento de un artículo de la plataforma puede volverse un bloque de tu cuaderno, con su título y autor.",
      steps: [
        "Abre un artículo y selecciona un fragmento.",
        "Elige **Enviar al cuaderno** y la página donde guardarlo.",
        "En el cuaderno, **Abrir en el fragmento** muestra el artículo al lado, en el punto justo, mientras escribes.",
      ],
      marksTitle: "Lo que ya marcaste",
      marks:
        "Los fragmentos que marcas o comentas al leer quedan en **Notas de lectura**, el segundo ícono de arriba de la pestaña **Páginas**. Desde ahí, lleva cada uno a una página.",
      articleTitle: "De la página al artículo",
      article:
        "Cuando una página esté lista, **Convertir en artículo** crea un borrador con una copia. La página sigue siendo privada. Para unir las ideas antes, mira [[links]].",
    },
  },
};
