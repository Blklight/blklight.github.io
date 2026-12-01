import type { ShowcaseCategory } from "@/components/showcase/types";
import { ChamferButton } from "@/components/ui/chamfer-button";
import { ChamferPop } from "@/components/ui/chamfer-pop";
import { CornerFrame } from "@/components/ui/corner-frame";
import { FilletCard } from "@/components/ui/fillet-card";

function ChamferButtonDemo() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <ChamferButton>Default</ChamferButton>
      <ChamferButton variant="secondary" corner="tr">
        Secondary
      </ChamferButton>
      <ChamferButton variant="ghost" corner="tl">
        Ghost
      </ChamferButton>
      <ChamferButton variant="destructive" corner="bl">
        Destructive
      </ChamferButton>
      <ChamferButton size="lg">Large</ChamferButton>
    </div>
  );
}

function CornerFrameDemo() {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <CornerFrame className="p-6 text-sm">Padrão (md)</CornerFrame>
      <CornerFrame
        className="p-6 text-sm"
        cornerSize="sm"
        corners={["tl", "br"]}
        color="var(--primary)"
        cornerOpacity={1}
      >
        Cor + tl/br
      </CornerFrame>
      <CornerFrame
        className="p-6 text-sm"
        cornerSize={[20, 8]}
        cornerOffset={4}
      >
        Assimétrico + offset
      </CornerFrame>
    </div>
  );
}

function ChamferPopDemo() {
  return (
    <div className="grid gap-8 p-2 sm:grid-cols-2">
      <ChamferPop variant="static" corners={["tl", "br"]} offset={6}>
        <div className="chamfer chamfer-tl chamfer-br bg-primary p-6 text-primary-foreground">
          <p className="font-mono text-xs uppercase tracking-wider">Estático</p>
          <p className="mt-2 text-sm">A sombra fica sempre projetada.</p>
        </div>
      </ChamferPop>
      <ChamferPop corners="all" dir="br" offset={8} shadow="var(--primary)">
        <a
          href="#chamfer-pop"
          className="chamfer chamfer-all block border-0 bg-card p-6 text-card-foreground outline-none"
        >
          <p className="font-mono text-xs uppercase tracking-wider">Hover</p>
          <p className="mt-2 text-sm">Passe o mouse ou chegue com Tab.</p>
        </a>
      </ChamferPop>
      <ChamferPop variant="static" offset={4}>
        <FilletCard corners={["tr"]} radius={4} className="p-6">
          <p className="font-mono text-xs uppercase tracking-wider">Fillet</p>
          <p className="mt-2 text-sm">A extrusão segue o filete do card.</p>
        </FilletCard>
      </ChamferPop>
      <ChamferPop
        variant="static"
        mode="layer"
        corners={["tr"]}
        fillet={{ radius: 4 }}
        offset={6}
      >
        <FilletCard corners={["tr"]} radius={4} className="p-6">
          <p className="font-mono text-xs uppercase tracking-wider">Layer</p>
          <p className="mt-2 text-sm">Silhueta separada atrás do card.</p>
        </FilletCard>
      </ChamferPop>
      <div className="flex items-center">
        <ChamferPop
          variant="static"
          corners={["br"]}
          size="sm"
          dir="br"
          offset={3}
          inset={0.75}
          className="inline-block"
        >
          <ChamferButton>Confirmar</ChamferButton>
        </ChamferPop>
      </div>
    </div>
  );
}

export const chamferCategory: ShowcaseCategory = {
  id: "chamfer",
  title: "Chamfer",
  items: [
    { slug: "chamfer-button", name: "Chamfer Button", demo: ChamferButtonDemo },
    { slug: "corner-frame", name: "Corner Frame", demo: CornerFrameDemo },
    { slug: "chamfer-pop", name: "Chamfer Pop", demo: ChamferPopDemo },
  ],
};
