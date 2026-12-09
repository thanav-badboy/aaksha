import { errorResponse, readForm, readImage } from "@/lib/api";
import { CoachError, generateStructured } from "@/lib/gemini";
import { ANALYSIS_SCHEMA, COACH_SYSTEM, analysisPrompt } from "@/lib/prompts";
import { MAX_NOTE_LENGTH, isGoal, validateAnalysis } from "@/lib/validation";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const form = await readForm(req);
    const goal = form.get("goal");
    if (!isGoal(goal)) throw new CoachError("bad_goal", "Please choose what kind of photo you're aiming for.", 400);
    const note = String(form.get("note") ?? "").slice(0, MAX_NOTE_LENGTH).trim();
    const image = await readImage(form, "image");

    const analysis = await generateStructured({
      system: COACH_SYSTEM,
      prompt: analysisPrompt(goal, note),
      images: [image],
      schema: ANALYSIS_SCHEMA,
      validate: validateAnalysis,
    });
    // The image only lives in memory for this request; nothing is stored.
    return Response.json({ analysis });
  } catch (err) {
    return errorResponse(err);
  }
}
