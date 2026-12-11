import type { paths } from "../api.generated";

// Request shapes taken from the API's OpenAPI spec (`bun run gen:api`).
type Op<P extends keyof paths, M extends keyof paths[P]> = NonNullable<
  paths[P][M]
>;
export type JsonBody<P extends keyof paths, M extends keyof paths[P]> =
  Op<P, M> extends {
    requestBody?: { content: { "application/json": infer B } };
  }
    ? B
    : never;
export type Query<P extends keyof paths, M extends keyof paths[P]> =
  Op<P, M> extends { parameters: { query?: infer Q } } ? NonNullable<Q> : never;
