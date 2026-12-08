import { Navbar } from "@/components/navbar";
import type { PaperColors } from "@/components/document/types";
import { DocumentCode } from "@/components/reader/document-code";
import {
  CodeBlock,
  CodeBlockContent,
  CodeBlockFooter,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@/components/ui/code-block";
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

function Label({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-8 mb-2 font-mono text-xs uppercase tracking-wider opacity-60 first:mt-0">
      {children}
    </p>
  );
}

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
            copiar, diff) nos três tipos de papel. Abaixo, partes do componente
            que o editor ainda não oferece.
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
                  <DocumentCode code={TS} language="typescript" />
                  <DocumentCode code={DIFF} language="diff" />
                  <DocumentCode code={LONG} language="javascript" />
                  <DocumentCode code={"Texto puro.\nSem cores."} language={null} />
                </div>
              </PaperSurface>
            </section>
          ))}

          <section aria-label="Partes ainda fora do editor">
            <p className="mb-3 font-mono text-xs uppercase tracking-wider text-muted-foreground">
              Partes ainda fora do editor
            </p>
            <div className="grid gap-6 bg-background p-8 shadow-xl md:grid-cols-2">
              <div>
                <Label>Linhas destacadas (2 e 3)</Label>
                <CodeBlock>
                  <CodeBlockContent lineNumbers>
                    {TS.split("\n").map((line, index) => (
                      <CodeBlockLine
                        // biome-ignore lint/suspicious/noArrayIndexKey: static lab sample
                        key={index}
                        variant={
                          index === 2 || index === 3 ? "highlighted" : "default"
                        }
                      >
                        {line}
                      </CodeBlockLine>
                    ))}
                  </CodeBlockContent>
                </CodeBlock>
              </div>
              <div>
                <Label>Erro (variante destructive)</Label>
                <CodeBlock variant="destructive">
                  <CodeBlockHeader>
                    <CodeBlockTitle>Terminal</CodeBlockTitle>
                  </CodeBlockHeader>
                  <CodeBlockContent>
                    {"TypeError: Cannot read properties of undefined\n  at load (docs.ts:4:15)"}
                  </CodeBlockContent>
                </CodeBlock>
              </div>
              <div>
                <Label>Tamanho pequeno, começando na linha 40</Label>
                <CodeBlock size="sm">
                  <CodeBlockContent lineNumbers startLine={40}>
                    {"const a = 1;\nconst b = 2;\nexport { a, b };"}
                  </CodeBlockContent>
                </CodeBlock>
              </div>
              <div>
                <Label>Com rodapé</Label>
                <CodeBlock>
                  <CodeBlockHeader>
                    <CodeBlockTitle>app/docs.ts</CodeBlockTitle>
                  </CodeBlockHeader>
                  <CodeBlockContent>{"export const x = 1;"}</CodeBlockContent>
                  <CodeBlockFooter className="text-xs">
                    Rodapé: legenda, fonte, saída…
                  </CodeBlockFooter>
                </CodeBlock>
              </div>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
