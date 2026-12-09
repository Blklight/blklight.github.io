import { IMAGE_FILTERS } from "./presets";

/** Every preset in one sprite, mounted once in the root layout so `url(#if-…)` always resolves. */
export function ImageFilterDefs() {
  return (
    <svg
      width="0"
      height="0"
      aria-hidden="true"
      className="pointer-events-none absolute"
    >
      <defs>
        {IMAGE_FILTERS.map((filter) => (
          <filter
            key={filter.id}
            id={`if-${filter.id}`}
            colorInterpolationFilters={filter.space}
          >
            <feColorMatrix type="matrix" values={filter.matrix} />
            <feComponentTransfer>
              <feFuncR type={filter.kind ?? "table"} tableValues={filter.r} />
              <feFuncG type={filter.kind ?? "table"} tableValues={filter.g} />
              <feFuncB type={filter.kind ?? "table"} tableValues={filter.b} />
            </feComponentTransfer>
          </filter>
        ))}
      </defs>
    </svg>
  );
}
