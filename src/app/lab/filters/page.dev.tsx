import { FiltersLab } from "./filters-lab";

export default function FiltersLabPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">
        Filtros de imagem
      </h1>
      <p className="mb-6 text-sm text-muted-foreground">
        Todos os presets ao mesmo tempo, com o projeto de origem e o nome
        original. Escolha as imagens de amostra no topo.
      </p>
      <FiltersLab />
    </div>
  );
}
