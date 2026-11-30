# ChamferPop — sombra chanfrada (estática e com hover)

Guia autocontido da sombra sólida que "salta" de um elemento chanfrado.
Cobre os **dois modos de uso**:

- **Estático** — a sombra fica sempre projetada (visual industrial / neo-brutalista).
- **Hover** — a sombra se revela e o card salta ao passar o mouse, com clique tátil.

Não depende de Radix, Base UI, canvas, SVG nem JavaScript de animação:
é `clip-path` + `transform` + `opacity`, acelerado pela GPU.

---

## 1. O princípio geométrico (por que recuar 1px)

`box-shadow` não respeita `clip-path`, então a sombra é uma **segunda silhueta**
empilhada atrás do elemento:

```text
┌──────────────────────────┐
│  .pop-face (z:1)         │  ← o conteúdo, deslocado
│      ┌───────────────────┤
│      │ .pop-shadow (z:0) │  ← cor sólida, parada no lugar
└──────┴───────────────────┘
```

As duas camadas usam o **mesmo recorte**, com uma diferença: a sombra é
desenhada `inset` px **para dentro** da caixa.

### Por que para dentro?

Quando a face se move na diagonal de 45°, as quinas cortadas deslizam quase
colineares com as quinas da sombra. O anti-aliasing de subpixel faz a quina da
sombra **vazar ~1px para fora**, aparecendo como um fio desalinhado na diagonal.

Recuando a sombra, qualquer resíduo sobra **escondido atrás do card**, nunca para fora.

### A matemática do recuo

Encolher a caixa em `inset` px em cada lado já recua as arestas retas em `inset`.
Para que a diagonal de 45° recue **a mesma espessura perpendicular**, a perna do
corte encolhe:

\[
\text{perna}_{\text{sombra}} = \text{corte} - \text{inset} \times (2 - \sqrt{2})
\approx \text{corte} - \text{inset} \times 0.586
\]

Com `inset = 1` e corte de `16px`: perna da sombra = `15.414px`.
Cantos **sem** chanfro ficam quadrados (perna `0px`) — a silhueta continua fiel ao filho.

---

## 2. CSS puro (qualquer projeto, sem React)

Cole no seu CSS global. Funciona em HTML puro e serve de base para o componente React.

```css
/* ============================================================
   CHAMFER-POP — base
   ============================================================ */
.chamfer-pop {
  --c: 16px;                     /* tamanho do chanfro */
  --tl: 0px; --tr: 0px; --br: 0px; --bl: 0px;   /* pernas ativas */
  --inset: 1px;                  /* recuo da sombra para dentro */
  --pop-x: 6px; --pop-y: -6px;   /* vetor da projeção (direção) */
  --pop-shadow: #0f172a;         /* cor sólida da sombra */

  position: relative;
  isolation: isolate;
  display: inline-block;
  /* a sombra e o salto precisam de ar em volta: */
  overflow: visible;
}

/* Cantos ativos — combine como quiser */
.pop-tl  { --tl: var(--c); }
.pop-tr  { --tr: var(--c); }
.pop-br  { --br: var(--c); }
.pop-bl  { --bl: var(--c); }
.pop-all { --tl: var(--c); --tr: var(--c); --br: var(--c); --bl: var(--c); }

/* Escala */
.pop-xs { --c: 4px; }
.pop-sm { --c: 8px; }
.pop-lg { --c: 24px; }
.pop-xl { --c: 32px; }

/* ============================================================
   FACE (frente) — recorte padrão
   ============================================================ */
.chamfer-pop > .pop-face {
  position: relative;
  z-index: 1;
  clip-path: polygon(
    var(--tl) 0, calc(100% - var(--tr)) 0,
    100% var(--tr), 100% calc(100% - var(--br)),
    calc(100% - var(--br)) 100%, var(--bl) 100%,
    0 calc(100% - var(--bl)), 0 var(--tl)
  );
}

/* ============================================================
   SOMBRA (trás) — mesma silhueta, recuada --inset para dentro
   ============================================================ */
.chamfer-pop > .pop-shadow {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background: var(--pop-shadow);

  /* 0.586 = 2 − √2: compensação da diagonal */
  --k: calc(var(--inset) * 0.58579);
  --e: var(--inset);

  clip-path: polygon(
    calc(var(--e) + max(0px, calc(var(--tl) - var(--k)))) var(--e),
    calc(100% - var(--e) - max(0px, calc(var(--tr) - var(--k)))) var(--e),
    calc(100% - var(--e)) calc(var(--e) + max(0px, calc(var(--tr) - var(--k)))),
    calc(100% - var(--e)) calc(100% - var(--e) - max(0px, calc(var(--br) - var(--k)))),
    calc(100% - var(--e) - max(0px, calc(var(--br) - var(--k)))) calc(100% - var(--e)),
    calc(var(--e) + max(0px, calc(var(--bl) - var(--k)))) calc(100% - var(--e)),
    var(--e) calc(100% - var(--e) - max(0px, calc(var(--bl) - var(--k)))),
    var(--e) calc(var(--e) + max(0px, calc(var(--tl) - var(--k))))
  );
}

/* ============================================================
   MODOS DE USO
   ============================================================ */

/* ESTÁTICO — sombra sempre projetada, face deslocada permanentemente */
.chamfer-pop.is-static > .pop-face {
  transform: translate(var(--pop-x), var(--pop-y));
}

/* HOVER — sombra revela e face salta */
.chamfer-pop.is-hover > .pop-shadow {
  opacity: 0;
  transition: opacity 500ms cubic-bezier(0.16, 1, 0.3, 1);
}
.chamfer-pop.is-hover > .pop-face {
  transition: transform 500ms cubic-bezier(0.16, 1, 0.3, 1);
  will-change: transform;
}
.chamfer-pop.is-hover:hover > .pop-shadow,
.chamfer-pop.is-hover:focus-within > .pop-shadow { opacity: 1; }
.chamfer-pop.is-hover:hover > .pop-face,
.chamfer-pop.is-hover:focus-within > .pop-face {
  transform: translate(var(--pop-x), var(--pop-y));
}

/* clique: afunda de volta (só no hover) */
.chamfer-pop.is-hover:active > .pop-face {
  transition-duration: 150ms;
  transform: translate(calc(var(--pop-x) * .4), calc(var(--pop-y) * .4));
}

/* ============================================================
   DIREÇÕES (a face anda no sentido OPOSTO à sombra)
   ============================================================ */
.dir-bl { --pop-x: 6px;  --pop-y: -6px; }  /* sombra embaixo-esquerda */
.dir-br { --pop-x: -6px; --pop-y: -6px; }  /* sombra embaixo-direita  */
.dir-tl { --pop-x: 6px;  --pop-y: 6px;  }  /* sombra em cima-esquerda */
.dir-tr { --pop-x: -6px; --pop-y: 6px;  }  /* sombra em cima-direita  */

@media (prefers-reduced-motion: reduce) {
  .chamfer-pop > .pop-face,
  .chamfer-pop > .pop-shadow { transition: none; }
}
```

### HTML

```html
<!-- ESTÁTICO: sombra sempre visível -->
<div class="chamfer-pop is-static pop-all dir-bl" style="--c:16px; --pop-shadow:#0f172a">
  <div class="pop-shadow" aria-hidden="true"></div>
  <div class="pop-face" style="background:#f5b301; color:#0f172a; padding:1.5rem">
    <h3>Card estático</h3>
    <p>A sombra não some: é projeção fixa.</p>
  </div>
</div>

<!-- HOVER: revela no mouse e no teclado (focus-within) -->
<div class="chamfer-pop is-hover pop-tl pop-br dir-bl" style="--c:16px; --pop-shadow:#0f172a">
  <div class="pop-shadow" aria-hidden="true"></div>
  <div class="pop-face" style="background:#fff; padding:1.5rem">
    <h3>Card interativo</h3>
    <p>Passe o mouse ou navegue com Tab.</p>
  </div>
</div>
```

**Atenção ao espaço:** o salto empurra a face `offset` px para fora da caixa.
Dê `padding`/`gap` no pai (ou `margin` no próprio card) para a sombra não ser
cortada por um ancestor com `overflow: hidden`.

---

## 3. React / TypeScript — versão atual do projeto (hover)

### `chamfer-utils.ts` — a silhueta recuada

```ts
import * as React from "react";

export type Corner = "tl" | "tr" | "br" | "bl";
export type Size = "xs" | "sm" | "md" | "lg" | "xl" | number;

/**
 * Silhueta chanfrada recuada `inset` px para DENTRO da caixa: a caixa encolhe
 * `inset` em cada lado e as pernas dos cortes ativos encolhem `inset × (2 − √2)`,
 * de modo que TODA a borda — reta ou diagonal — fica exatamente `inset` px mais
 * funda. Cantos sem chanfro permanecem quadrados.
 */
export function chamferShadowStyle(corners: "all" | Corner[] = "all", inset = 1.5): React.CSSProperties {
  const active = new Set<Corner>(corners === "all" ? ["tl", "tr", "br", "bl"] : corners);
  const shrink = Number((inset * (2 - Math.SQRT2)).toFixed(3));
  const e = `${inset}px`;
  const leg = (corner: Corner) =>
    active.has(corner) ? `max(0px, calc(var(--${corner}, 0px) - ${shrink}px))` : "0px";
  const tl = leg("tl"), tr = leg("tr"), br = leg("br"), bl = leg("bl");
  return {
    clipPath: `polygon(calc(${e} + ${tl}) ${e}, calc(100% - ${e} - ${tr}) ${e}, calc(100% - ${e}) calc(${e} + ${tr}), calc(100% - ${e}) calc(100% - ${e} - ${br}), calc(100% - ${e} - ${br}) calc(100% - ${e}), calc(${e} + ${bl}) calc(100% - ${e}), ${e} calc(100% - ${e} - ${bl}), ${e} calc(${e} + ${tl}))`,
  };
}
```

### `chamfer-pop.tsx` — o componente (hover + `mode="filter"`)

```tsx
import * as React from "react";
import { cn } from "@/lib/utils";
import { chamferClass, chamferShadowStyle, chamferStyle, type Corner, type Size } from "./chamfer-utils";

type Dir = "bl" | "br" | "tl" | "tr";
const MOVE: Record<Dir, [number, number]> = { bl: [1, -1], br: [-1, -1], tl: [1, 1], tr: [-1, 1] };

export function ChamferPop({
  corners = ["tl", "br"], size = "md", dir = "bl", offset = 6, shadow = "var(--foreground)",
  mode = "layer", inset = 1, className, children,
}: { mode?: "layer" | "filter"; corners?: Corner[] | "all"; size?: Size; dir?: Dir;
     offset?: number; shadow?: string; inset?: number; className?: string; children: React.ReactNode }) {
  const [x, y] = MOVE[dir];
  const vars = { "--pop-x": `${x * offset}px`, "--pop-y": `${y * offset}px`, "--pop-shadow": shadow } as React.CSSProperties;

  if (mode === "filter") {
    // drop-shadow nativo: o navegador projeta o clip-path do filho (sem camada duplicada)
    return (
      <div className={cn("chamfer-pop-filter", className)} style={vars}>
        <div className="chamfer-pop-face h-full">{children}</div>
      </div>
    );
  }

  // Camada física: silhueta idêntica à do filho, recuada `inset` px (0 desliga o recuo)
  return (
    <div className={cn("group/pop relative isolate", className)} style={vars}>
      <div aria-hidden
        className={cn(chamferClass(corners, size), "absolute inset-0 -z-10 opacity-0 transition-opacity duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/pop:opacity-100 group-focus-within/pop:opacity-100")}
        style={{ ...chamferStyle(size), ...chamferShadowStyle(corners, inset), background: shadow } as React.CSSProperties} />
      <div className="h-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform group-hover/pop:[transform:translate(var(--pop-x),var(--pop-y))] group-focus-within/pop:[transform:translate(var(--pop-x),var(--pop-y))] group-active/pop:[transform:translate(calc(var(--pop-x)*.4),calc(var(--pop-y)*.4))] group-active/pop:duration-150 motion-reduce:transition-none">
        {children}
      </div>
    </div>
  );
}
```

CSS adicional só para `mode="filter"`:

```css
.chamfer-pop-filter .chamfer-pop-face {
  transition: transform 500ms cubic-bezier(0.16,1,0.3,1), filter 500ms cubic-bezier(0.16,1,0.3,1);
  filter: drop-shadow(0 0 0 transparent);
}
.chamfer-pop-filter:hover .chamfer-pop-face,
.chamfer-pop-filter:focus-within .chamfer-pop-face {
  transform: translate(var(--pop-x), var(--pop-y));
  filter: drop-shadow(calc(var(--pop-x) * -1) calc(var(--pop-y) * -1) 0 var(--pop-shadow));
}
.chamfer-pop-filter:active .chamfer-pop-face {
  transition-duration: 150ms;
  transform: translate(calc(var(--pop-x) * .4), calc(var(--pop-y) * .4));
  filter: drop-shadow(calc(var(--pop-x) * -.4) calc(var(--pop-y) * -.4) 0 var(--pop-shadow));
}
@media (prefers-reduced-motion: reduce) { .chamfer-pop-filter .chamfer-pop-face { transition: none; } }
```

> `mode="filter"` **não consegue recuar para dentro** — `drop-shadow` só projeta
> para fora — então ele mostra a franja de antialiasing nas diagonais. Use
> `mode="layer"` (o padrão) quando o acabamento na quina importar.

---

## 4. Uso estático em React (patch de 6 linhas)

O componente acima é só hover. Para o modo **estático** sem escrever CSS à mão,
adicione a prop `variant`:

```tsx
export function ChamferPop({
  corners = ["tl", "br"], size = "md", dir = "bl", offset = 6, shadow = "var(--foreground)",
  mode = "layer", inset = 1,
  variant = "hover",                       // ← NOVO: "hover" | "static"
  className, children,
}: { mode?: "layer" | "filter"; corners?: Corner[] | "all"; size?: Size; dir?: Dir;
     offset?: number; shadow?: string; inset?: number;
     variant?: "hover" | "static";         // ← NOVO
     className?: string; children: React.ReactNode }) {
  const [x, y] = MOVE[dir];
  const isStatic = variant === "static";   // ← NOVO
  const vars = { "--pop-x": `${x * offset}px`, "--pop-y": `${y * offset}px`, "--pop-shadow": shadow } as React.CSSProperties;

  if (mode === "filter") { /* ...igual... */ }

  return (
    <div className={cn("group/pop relative isolate", className)} style={vars}>
      <div aria-hidden
        className={cn(
          chamferClass(corners, size),
          "absolute inset-0 -z-10",
          isStatic
            ? "opacity-100"                 // ← NOVO: sombra sempre acesa
            : "opacity-0 transition-opacity duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/pop:opacity-100 group-focus-within/pop:opacity-100",
        )}
        style={{ ...chamferStyle(size), ...chamferShadowStyle(corners, inset), background: shadow } as React.CSSProperties} />

      <div className={cn(
        "h-full",
        isStatic
          ? "[transform:translate(var(--pop-x),var(--pop-y))]"   // ← NOVO: deslocamento fixo
          : "transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform group-hover/pop:[transform:translate(var(--pop-x),var(--pop-y))] group-focus-within/pop:[transform:translate(var(--pop-x),var(--pop-y))] group-active/pop:[transform:translate(calc(var(--pop-x)*.4),calc(var(--pop-y)*.4))] group-active/pop:duration-150 motion-reduce:transition-none",
      )}>
        {children}
      </div>
    </div>
  );
}
```

Sem o patch, o estático já funciona com o CSS puro da seção 2
(`class="chamfer-pop is-static ..."`).

---

## 5. Exemplos

```tsx
/* ESTÁTICO — card de destaque, sombra sempre projetada */
<ChamferPop variant="static" dir="bl" offset={6} shadow="#0f172a" corners={["tl","br"]}>
  <ChamferCard corners={["tl","br"]} className="bg-primary text-primary-foreground p-6">
    <h4 className="font-bold">VAGA EM DESTAQUE</h4>
    <p className="text-sm">A sombra fica sempre visível.</p>
  </ChamferCard>
</ChamferPop>

/* HOVER — revela no mouse e no teclado */
<ChamferPop dir="br" offset={8} shadow="var(--primary)" corners="all">
  <ChamferCard corners="all" className="p-6">
    <h4>Card interativo</h4>
    <p className="text-sm">Passe o mouse ou navegue com Tab.</p>
  </ChamferCard>
</ChamferPop>

/* BOTÃO pequeno — chanfro em UM canto só, projeção curta */
<ChamferPop variant="static" dir="br" offset={3} inset={0.75} shadow="#0f172a" corners={["br"]} size="sm">
  <button className="px-5 py-2.5 bg-primary text-primary-foreground font-bold">
    CONFIRMAR
  </button>
</ChamferPop>
```

---

## 6. Regras e ajuste fino

| Prop | Padrão | O que faz |
| :--- | :--- | :--- |
| `variant` | `"hover"` | `"static"` = projeção fixa; `"hover"` = revela no mouse/teclado. |
| `dir` | `"bl"` | Direção da sombra: `bl`, `br`, `tl`, `tr`. A face anda no sentido oposto. |
| `offset` | `6` | No estático é a espessura da projeção; no hover é a distância do salto. |
| `inset` | `1` | Recuo da sombra para dentro. `0` = silhueta 1:1 (aparece o fio de 1px). |
| `shadow` | `var(--foreground)` | Cor sólida da camada de trás. |
| `corners` | `["tl","br"]` | `"all"` ou a lista de cantos chanfrados — **igual à do filho**. |
| `size` | `"md"` | `xs` 4 · `sm` 8 · `md` 16 · `lg` 24 · `xl` 32, ou número em px. |
| `mode` | `"layer"` | `"layer"` = camada física (nítida); `"filter"` = `drop-shadow` nativo. |

**Regras de ouro**

1. `corners` e `size` da sombra devem ser **os mesmos do filho**, senão a silhueta não coincide.
2. Prefira `mode="layer"`: é o único que consegue recuar a sombra para dentro.
3. `inset` entre `0.75` e `1.5` resolve o fio de 1px. Acima disso a sombra começa a
   parecer "afundada" e cria degrau na emenda com a borda reta.
4. Botões pequenos: chanfro em **um canto só** + `offset` curto (3–4px).
5. Dê espaço em volta — o salto e a sombra saem da caixa do elemento.
6. `prefers-reduced-motion` / `motion-reduce` desliga a animação; o estático continua
   funcionando porque não depende de transição.
