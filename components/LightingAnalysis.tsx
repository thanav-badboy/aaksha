import type { Analysis } from "@/lib/types";
import { Observations, RecList, Section } from "./ResultParts";

const QUALITY: Record<Analysis["lighting"]["quality"], string> = {
  soft: "Soft — gentle, even light with smooth shadows",
  harsh: "Harsh — strong light with hard-edged shadows",
  mixed: "Mixed — some areas soft, some harsh",
  unclear: "Can't tell from this photo",
};

export default function LightingAnalysis({ l }: { l: Analysis["lighting"] }) {
  return (
    <Section id="lighting" index="C" eyebrow="Lighting studio" title="What the light is doing" rating={l.rating}>
      <Observations items={[
        { label: "Light source", value: l.lightSource },
        { label: "Direction", value: l.direction },
        { label: "Quality", value: QUALITY[l.quality] },
        { label: "Shadows", value: l.shadows },
      ]} />
      <RecList recs={l.recommendations} />
    </Section>
  );
}
