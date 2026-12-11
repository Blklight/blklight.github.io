import { TexturesLab } from "./textures-lab";

export default function TexturesLabPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">
        Texturas de impressão
      </h1>
      <p className="mb-6 text-sm text-muted-foreground">
        Um único renderizador WebGL2 para a página toda desenha cada imagem uma
        vez; a cor vem dos filtros de capa.
      </p>
      <TexturesLab />
    </div>
  );
}
