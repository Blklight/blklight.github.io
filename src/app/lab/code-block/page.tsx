import { Navbar } from "@/components/navbar";
import type { PaperColors } from "@/components/document/types";
import { DocumentCode } from "@/components/reader/document-code";
import type { CodeBlockOptions } from "@/features/documents/code-block-node";
import { PaperSurface } from "@/features/documents/design/paper-surface";

const TS = `type Doc = { id: string; title: string };

export async function load(id: string): Promise<Doc> {
  const res = await fetch(\`/api/docs/\${id}\`);
  if (!res.ok) throw new Error("not found");
  return res.json();
}`;

const DIFF = ` export function Greeting({ name }: { name: string }) {
-  return <p>Hello, {name}</p>;
+  return <p className="text-sm">Olá, {name}!</p>;
 }`;

const LONG = `const muitoLonga = ["um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez"].map((s) => s.toUpperCase()).join(", ");`;

const ERROR = `TypeError: Cannot read properties of undefined (reading 'map')
    at load (lib/docs.ts:4:15)`;

const opts = (o: Partial<CodeBlockOptions>): CodeBlockOptions => ({
  filename: null,
  highlight: null,
  start: null,
  lineNumbers: true,
  caption: null,
  error: false,
  ...o,
});

const PAPERS: { label: string; colors: PaperColors | null }[] = [
  { label: "Papel do tema", colors: null },
  {
    label: "Papel claro do autor",
    colors: {
      bg: "#f3e9c6",
      text: "#2b2418",
      muted: "#6b5e44",
      border: "#2b2418",
    },
  },
  {
    label: "Papel escuro do autor",
    colors: {
      bg: "#1d1b2e",
      text: "#ece6d6",
      muted: "#a49f93",
      border: "#ece6d6",
    },
  },
];


/** Lab: the reader's code block on each paper, and the component's other parts. */
export default function CodeBlockLab() {
  return (
    <>
      <Navbar />
      <div className="reader-desk min-h-screen px-4 py-10 md:px-8">
        <header className="mx-auto mb-8 max-w-5xl">
          <h1 className="text-2xl font-semibold tracking-tight">
            Bloco de código
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            O bloco do leitor (cores no servidor, quebrar linhas, baixar,
            copiar, diff) com as opções do editor: nome do arquivo, linhas
            destacadas, início da numeração, sem números, legenda e erro.
          </p>
        </header>
        <div className="mx-auto flex max-w-5xl flex-col gap-10">
          {PAPERS.map((paper) => (
            <section key={paper.label} aria-label={paper.label}>
              <p className="mb-3 font-mono text-xs uppercase tracking-wider text-muted-foreground">
                {paper.label}
              </p>
              <PaperSurface
                paperColors={paper.colors}
                paperTexture={{ type: "none", opacity: 0 }}
                textureStyle={{}}
                className="bg-background shadow-xl"
                contentClassName="p-8 md:p-10"
              >
                <div
                  className="doc-prose font-serif"
                  style={paper.colors ? { color: paper.colors.text } : {}}
                >
                  <p>Um parágrafo antes, para comparar o tamanho do código.</p>
                  <DocumentCode
                    code={TS}
                    language="typescript"
                    options={opts({ filename: "lib/docs.ts", highlight: "3-4" })}
                  />
                  <DocumentCode
                    code={DIFF}
                    language="diff"
                    options={opts({ filename: "components/greeting.tsx" })}
                  />
                  <DocumentCode
                    code={LONG}
                    language="javascript"
                    options={opts({ lineNumbers: false })}
                  />
                  <DocumentCode
                    code={"const a = 1;\nconst b = 2;\nexport { a, b };"}
                    language="typescript"
                    options={opts({
                      start: 40,
                      highlight: "41",
                      caption: "Trecho do fim do arquivo, a partir da linha 40.",
                    })}
                  />
                  <DocumentCode
                    code={ERROR}
                    language={null}
                    options={opts({ error: true, filename: "Terminal" })}
                  />
                </div>
              </PaperSurface>
            </section>
          ))}

        </div>
      </div>
    </>
  );
}
