// Dev only: one published trail (a book with sections) over feed_ana's
// documents, so the dossier can be wired against real API data.
// Run `bun run dev:seed-feed` first. Idempotent by the book's title.
const API = process.env.API_URL ?? "http://localhost:4000";
const PASSWORD = "Feed#2026seed";
const CODE = "TRL-001";

async function call<T>(
  path: string,
  init: { method?: string; token?: string; body?: unknown } = {},
): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    method: init.method ?? "GET",
    headers: {
      ...(init.body === undefined
        ? {}
        : { "content-type": "application/json" }),
      ...(init.token ? { authorization: `Bearer ${init.token}` } : {}),
    },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
  const json = (await res.json().catch(() => ({}))) as {
    data: T;
    message?: string;
  };
  if (res.status >= 300)
    throw new Error(
      `${init.method ?? "GET"} ${path}: ${res.status} ${json.message ?? ""}`,
    );
  return json.data;
}

const { accessToken: token } = await call<{ accessToken: string }>(
  "/api/v1/auth/login",
  {
    method: "POST",
    body: { identifier: "feed_ana", password: PASSWORD },
  },
);

const books = await call<{ id: string; code?: string | null; title: string }[]>(
  "/api/v1/books/me",
  { token },
);
if (books.some((b) => b.title === "Desenho do zero")) {
  console.log("seed-trail: already there");
  process.exit(0);
}

const docs = await call<{ id: string; title: string; status: string }[]>(
  "/api/v1/documents/me?limit=50",
  { token },
);
const published = docs.filter((d) => d.status === "published");
if (published.length < 3)
  throw new Error("seed-trail: run dev:seed-feed first");

const categories =
  await call<{ id: string; slug: string }[]>("/api/v1/categories");
const categoryId = categories.find(
  (c) => c.slug === "digital-illustration",
)?.id;

const book = await call<{ id: string }>("/api/v1/books", {
  method: "POST",
  token,
  body: {
    title: "Desenho do zero",
    description: "Trilha de exemplo do dossiê.",
    code: CODE,
    categoryId,
  },
});

const SECTIONS = [
  { title: "Fundamentos", color: "oklch(0.72 0.15 250)" },
  { title: "Prática", color: "oklch(0.75 0.16 60)" },
];
const sections = [];
for (const s of SECTIONS)
  sections.push(
    await call<{ id: string }>(`/api/v1/books/${book.id}/sections`, {
      method: "POST",
      token,
      body: s,
    }),
  );

// First half under the first tab, the rest under the second, the last one loose.
const half = Math.ceil(published.length / 2);
for (const [i, doc] of published.entries()) {
  const sectionId =
    i === published.length - 1 ? null : sections[i < half ? 0 : 1]?.id;
  await call(`/api/v1/books/${book.id}/chapters`, {
    method: "POST",
    token,
    body: { documentId: doc.id, sectionId },
  });
}
await call(`/api/v1/books/${book.id}/publish`, { method: "PATCH", token });

console.log(`seed-trail: ${CODE} published with ${published.length} chapters`);
export {};
