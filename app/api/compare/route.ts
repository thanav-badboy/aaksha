import { errorResponse, readForm, readImage } from "@/lib/api";
import { CoachError, generateStructured } from "@/lib/gemini";
import { COACH_SYSTEM, COMPARISON_SCHEMA, comparisonPrompt } from "@/lib/prompts";
import { isGoal, validateComparison } from "@/lib/validation";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const form = await readForm(req);
    const goal = form.get("goal");
    if (!isGoal(goal)) throw new CoachError("bad_goal", "Missing photography goal.", 400);
    const priorities = form.getAll("priority").map((p) => String(p).slice(0, 200)).slice(0, 3);
    const original = await readImage(form, "original");
    const retake = await readImage(form, "retake");

    const comparison = await generateStructured({
      system: COACH_SYSTEM,
      prompt: comparisonPrompt(goal, priorities),
      images: [original, retake],
      schema: COMPARISON_SCHEMA,
      validate: validateComparison,
    });
    return Response.json({ comparison });
  } catch (err) {
    return errorResponse(err);
  }
}
