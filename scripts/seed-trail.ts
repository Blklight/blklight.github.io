// Dev only: published trails over feed_ana's documents, so the dossier and
// the shelf can be worked on against real API data.
// Run `bun run dev:seed-feed` first. Idempotent by trail title.
const API = process.env.API_URL ?? "http://localhost:4000";
const PASSWORD = "Feed#2026seed";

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

const BLUE = "oklch(0.72 0.15 250)";
const AMBER = "oklch(0.75 0.16 60)";
const GREEN = "oklch(0.7 0.14 150)";
const MAGENTA = "oklch(0.68 0.17 330)";

/**
 * Each trail: its tabs, then the documents (by index into feed_ana's published
 * list) per tab; `null` holds the loose ones.
 */
const TRAILS: {
  title: string;
  code: string;
  description: string;
  tabs: { title: string; color: string; docs: number[] }[];
  loose: number[];
}[] = [
  {
    title: "Desenho do zero",
    code: "TRL-001",
    description: "Trilha de exemplo do dossiê.",
    tabs: [
      { title: "Fundamentos", color: BLUE, docs: [0, 1, 2, 3] },
      { title: "Prática", color: AMBER, docs: [4, 5] },
    ],
    loose: [6],
  },
  {
    title: "Cor e luz",
    code: "TRL-002",
    description: "Três leituras sobre cor.",
    tabs: [{ title: "Cor", color: MAGENTA, docs: [3, 1, 6] }],
    loose: [],
  },
  {
    title: "Projetos de rua",
    code: "TRL-003",
    description: "Do esboço ao mapa.",
    tabs: [
      { title: "Observar", color: GREEN, docs: [6, 2] },
      { title: "Esboçar", color: BLUE, docs: [1, 5] },
      { title: "Publicar", color: AMBER, docs: [0, 4] },
    ],
    loose: [3],
  },
  {
    title: "Caderno de bolso",
    code: "TRL-004",
    description: "Duas notas soltas.",
    tabs: [],
    loose: [4, 2],
  },
];

const { accessToken: token } = await call<{ accessToken: string }>(
  "/api/v1/auth/login",
  {
    method: "POST",
    body: { identifier: "feed_ana", password: PASSWORD },
  },
);

const mine = await call<{ title: string }[]>("/api/v1/trails/me", { token });
const existing = new Set(mine.map((t) => t.title));

const docs = await call<{ id: string; status: string }[]>(
  "/api/v1/documents/me?limit=50",
  { token },
);
const published = docs.filter((d) => d.status === "published");
if (published.length < 7)
  throw new Error("seed-trail: run dev:seed-feed first");

const categories =
  await call<{ id: string; slug: string }[]>("/api/v1/categories");
const categoryId = categories.find(
  (c) => c.slug === "digital-illustration",
)?.id;

let created = 0;
for (const spec of TRAILS) {
  if (existing.has(spec.title)) continue;
  const trail = await call<{ id: string }>("/api/v1/trails", {
    method: "POST",
    token,
    body: {
      title: spec.title,
      description: spec.description,
      code: spec.code,
      categoryId,
    },
  });
  const add = (index: number, sectionId: string | null) =>
    call(`/api/v1/trails/${trail.id}/items`, {
      method: "POST",
      token,
      body: { documentId: published[index]?.id, sectionId },
    });
  for (const tab of spec.tabs) {
    const section = await call<{ id: string }>(
      `/api/v1/trails/${trail.id}/sections`,
      { method: "POST", token, body: { title: tab.title, color: tab.color } },
    );
    for (const i of tab.docs) await add(i, section.id);
  }
  for (const i of spec.loose) await add(i, null);
  await call(`/api/v1/trails/${trail.id}/publish`, { method: "PATCH", token });
  created += 1;
}

console.log(`seed-trail: ${created} trails created`);
export {};
