import {
  filterUrl,
  IMAGE_FILTERS,
  type ImageFilter,
} from "@/components/image-filters/presets";

const SAMPLES = ["/blklight-seo.jpg", "/badges/holo-bg.jpg", "/avatar.png"];
const SOURCES: ImageFilter["source"][] = [
  "blklight",
  "ultimatemercer",
  "allnew",
  "blklight-example",
];

function stops(filter: ImageFilter) {
  const [r, g, b] = [filter.r, filter.g, filter.b].map((table) =>
    table.split(/\s+/).map((value) => Math.round(Number(value) * 255)),
  );
  return r.map((_, i) => `rgb(${r[i]} ${g[i]} ${b[i]})`).join(", ");
}

function Samples({ filter }: { filter?: string }) {
  return (
    <div className="grid grid-cols-3 gap-1">
      {SAMPLES.map((src) => (
        // biome-ignore lint/performance/noImgElement: filter preview, no optimization needed
        <img
          key={src}
          src={src}
          alt=""
          loading="lazy"
          style={{ filter }}
          className="aspect-square w-full object-cover"
        />
      ))}
    </div>
  );
}

export default function FiltersLabPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">
        Filtros de imagem
      </h1>
      <p className="mb-8 text-sm text-muted-foreground">
        Todos os presets ao mesmo tempo, com o projeto de origem e o nome
        original.
      </p>
      <figure className="mb-10 max-w-sm">
        <Samples />
        <figcaption className="mt-2 font-mono text-xs uppercase">
          Original
        </figcaption>
      </figure>
      {SOURCES.map((source) => (
        <section key={source} className="mb-12">
          <h2 className="mb-4 font-mono text-sm uppercase tracking-wider">
            {source}
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {IMAGE_FILTERS.filter((filter) => filter.source === source).map(
              (filter) => (
                <figure key={filter.id}>
                  <Samples filter={filterUrl(filter.id)} />
                  <div
                    className="mt-2 h-2"
                    style={{
                      background: `linear-gradient(to right, ${stops(filter)})`,
                    }}
                  />
                  <figcaption className="mt-2 font-mono text-xs">
                    <span className="block font-semibold">{filter.id}</span>
                    <span className="text-muted-foreground">
                      {filter.source} · {filter.name}
                      {filter.space === "linearRGB" ? " · linearRGB" : ""}
                    </span>
                  </figcaption>
                </figure>
              ),
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
