import type { Analysis } from "@/lib/types";
import { Observations, RecList, Section } from "./ResultParts";

export default function CompositionAnalysis({ c }: { c: Analysis["composition"] }) {
  return (
    <Section id="composition" index="B" eyebrow="Composition & framing" title="Where everything sits" rating={c.rating}>
      <Observations items={[
        { label: "Subject placement", value: c.subjectPlacement },
        { label: "Visual balance", value: c.visualBalance },
        { label: "Framing", value: c.framing },
        { label: "Camera angle", value: c.cameraAngle },
        { label: "Background", value: c.background },
      ]} />
      <RecList recs={c.recommendations} />
    </Section>
  );
}
