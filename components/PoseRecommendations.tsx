import type { Analysis } from "@/lib/types";
import { Observations, RecList, Section } from "./ResultParts";

export default function PoseRecommendations({ p }: { p: Analysis["pose"] }) {
  return (
    <Section id="pose" index="D" eyebrow="Pose & positioning" title={p.applicable ? "Natural, relaxed, confident" : "No people in this shot"}>
      {p.applicable ? (
        <>
          <Observations items={[
            { label: "Positioning", value: p.positioning },
            { label: "Body angle", value: p.bodyOrientation },
            { label: "Hands", value: p.hands },
            { label: "Expression", value: p.expression },
          ]} />
          <RecList recs={p.recommendations} />
          <p className="mt-6 text-xs text-ink-mute">Pose coaching focuses on positioning and expression only — never on how anyone looks.</p>
        </>
      ) : (
        <p className="max-w-xl leading-relaxed text-ink-soft">
          The coach didn&apos;t find a person in this photograph, so pose advice is skipped. Add someone to the scene for scale and story — or keep focusing on composition and light.
        </p>
      )}
    </Section>
  );
}
