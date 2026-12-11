import { TexturesLab } from "./textures-lab";

export default function TexturesLabPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">
        Texturas de impressão
      </h1>
      <p className="mb-6 text-sm text-muted-foreground">
        Filtros SVG que transformam a imagem em tinta e papel. A cor vem de um
        filtro de capa encadeado depois. Sem canvas nem WebGL.
      </p>
      <TexturesLab />
    </div>
  );
}
