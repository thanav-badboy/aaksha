import { GOALS, RATINGS, type Analysis, type Comparison, type GoalId, type Rating, type Recommendation } from "./types";

/* ---------- Upload rules (shared by browser and server) ---------- */

export const ACCEPTED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"] as const;
export const ACCEPT_ATTR = ".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp";
/** Largest file a user may pick. The browser resizes it before upload. */
export const MAX_SOURCE_BYTES = 15 * 1024 * 1024;
/** Size the browser compresses each photo down to, so two photos (compare) fit in one request. */
export const CLIENT_TARGET_BYTES = 1.8 * 1024 * 1024;
/** Largest single image the API accepts. */
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
/** Largest whole request the API accepts — under Vercel's 4.5 MB function body limit. */
export const MAX_REQUEST_BYTES = 4.4 * 1024 * 1024;
export const MAX_NOTE_LENGTH = 300;

export function checkSourceFile(file: { type: string; size: number; name?: string }): string | null {
  const ext = file.name?.split(".").pop()?.toLowerCase() ?? "";
  const typeOk = (ACCEPTED_TYPES as readonly string[]).includes(file.type) ||
    (!file.type && ["jpg", "jpeg", "png", "webp"].includes(ext));
  if (!typeOk) return "That file type isn't supported. Please choose a JPG, PNG or WEBP photograph.";
  if (file.size === 0) return "That file looks empty. Please choose another photograph.";
  if (file.size > MAX_SOURCE_BYTES) return "That photograph is larger than 15 MB. Please choose a smaller one.";
  return null;
}

/** Identify the real image format from its first bytes, ignoring what the client claims. */
export function sniffImageType(bytes: Uint8Array): "image/jpeg" | "image/png" | "image/webp" | null {
  if (bytes.length < 12) return null;
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "image/png";
  const riff = String.fromCharCode(...bytes.slice(0, 4));
  const webp = String.fromCharCode(...bytes.slice(8, 12));
  if (riff === "RIFF" && webp === "WEBP") return "image/webp";
  return null;
}

export function isGoal(value: unknown): value is GoalId {
  return typeof value === "string" && GOALS.some((g) => g.id === value);
}

/* ---------- Model response validation ---------- */

export class InvalidResponseError extends Error {}

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);

function str(v: unknown, path: string, required = true): string {
  if (typeof v === "string" && v.trim()) return v.trim().slice(0, 1200);
  if (!required) return "";
  throw new InvalidResponseError(`Missing text at ${path}`);
}
function bool(v: unknown, path: string): boolean {
  if (typeof v === "boolean") return v;
  throw new InvalidResponseError(`Missing true/false at ${path}`);
}
function strList(v: unknown, max = 8): string[] {
  if (!Array.isArray(v)) return [];
  return v.filter((s): s is string => typeof s === "string" && !!s.trim()).map((s) => s.trim()).slice(0, max);
}
function oneOf<T extends string>(v: unknown, options: readonly T[], fallback: T): T {
  const s = typeof v === "string" ? v.toLowerCase().trim() : "";
  return (options as readonly string[]).includes(s) ? (s as T) : fallback;
}
const rating = (v: unknown): Rating => oneOf(v, RATINGS, "unclear");
function obj(v: unknown, path: string): Obj {
  if (isObj(v)) return v;
  throw new InvalidResponseError(`Missing section ${path}`);
}

function recs(v: unknown, max = 4): Recommendation[] {
  if (!Array.isArray(v)) return [];
  const out: Recommendation[] = [];
  for (const r of v) {
    if (!isObj(r)) continue;
    const title = str(r.title, "", false);
    const action = str(r.action, "", false);
    if (!title || !action) continue; // a tip without an action is not useful
    out.push({
      title,
      action,
      issue: str(r.issue, "", false),
      why: str(r.why, "", false),
      benefit: str(r.benefit, "", false),
    });
  }
  return out.slice(0, max);
}

export function validateAnalysis(raw: unknown): Analysis {
  const d = obj(raw, "root");
  const imageUsable = bool(d.imageUsable, "imageUsable");
  const overall = obj(d.overall, "overall");
  const comp = obj(d.composition, "composition");
  const light = obj(d.lighting, "lighting");
  const pose = isObj(d.pose) ? d.pose : {};
  const goalFit = obj(d.goalFit, "goalFit");
  const peopleVisible = typeof d.peopleVisible === "boolean" ? d.peopleVisible : false;
  // Never show pose coaching when the model says no one is in the frame.
  const poseApplicable = peopleVisible && pose.applicable === true;

  const analysis: Analysis = {
    imageUsable,
    unusableReason: str(d.unusableReason, "unusableReason", false),
    sceneSummary: str(d.sceneSummary, "sceneSummary", imageUsable),
    peopleVisible,
    overall: {
      headline: str(overall.headline, "overall.headline"),
      summary: str(overall.summary, "overall.summary"),
      strengths: strList(overall.strengths, 4),
    },
    goalFit: { rating: rating(goalFit.rating), explanation: str(goalFit.explanation, "goalFit.explanation", imageUsable) },
    composition: {
      rating: rating(comp.rating),
      subjectPlacement: str(comp.subjectPlacement, "composition.subjectPlacement", imageUsable),
      visualBalance: str(comp.visualBalance, "composition.visualBalance", false),
      framing: str(comp.framing, "composition.framing", false),
      cameraAngle: str(comp.cameraAngle, "composition.cameraAngle", false),
      background: str(comp.background, "composition.background", false),
      recommendations: recs(comp.recommendations, 3),
    },
    lighting: {
      rating: rating(light.rating),
      lightSource: str(light.lightSource, "lighting.lightSource", false),
      direction: str(light.direction, "lighting.direction", false),
      quality: oneOf(light.quality, ["soft", "harsh", "mixed", "unclear"] as const, "unclear"),
      shadows: str(light.shadows, "lighting.shadows", false),
      recommendations: recs(light.recommendations, 3),
    },
    pose: {
      applicable: poseApplicable,
      positioning: poseApplicable ? str(pose.positioning, "", false) : "",
      bodyOrientation: poseApplicable ? str(pose.bodyOrientation, "", false) : "",
      hands: poseApplicable ? str(pose.hands, "", false) : "",
      expression: poseApplicable ? str(pose.expression, "", false) : "",
      recommendations: poseApplicable ? recs(pose.recommendations, 3) : [],
    },
    priorities: recs(d.priorities, 3),
    retakeSteps: strList(d.retakeSteps, 7),
    checklist: strList(d.checklist, 8),
    tips: Array.isArray(d.tips)
      ? d.tips
          .filter(isObj)
          .map((t) => ({ term: str(t.term, "", false), explanation: str(t.explanation, "", false) }))
          .filter((t) => t.term && t.explanation)
          .slice(0, 4)
      : [],
    uncertainties: strList(d.uncertainties, 6),
  };

  if (imageUsable && analysis.priorities.length === 0) {
    throw new InvalidResponseError("No priorities returned");
  }
  return analysis;
}

export function validateComparison(raw: unknown): Comparison {
  const d = obj(raw, "root");
  const areas = Array.isArray(d.areas)
    ? d.areas.filter(isObj).map((a) => ({
        area: str(a.area, "areas.area", false),
        change: oneOf(a.change, ["better", "same", "worse", "unclear"] as const, "unclear"),
        observation: str(a.observation, "areas.observation", false),
      })).filter((a) => a.area && a.observation).slice(0, 6)
    : [];
  if (areas.length === 0) throw new InvalidResponseError("No comparison areas returned");
  return {
    sameScene: typeof d.sameScene === "boolean" ? d.sameScene : true,
    verdict: oneOf(d.verdict, ["improved", "mixed", "similar", "declined"] as const, "similar"),
    headline: str(d.headline, "headline"),
    summary: str(d.summary, "summary"),
    areas,
    prioritiesFollowed: Array.isArray(d.prioritiesFollowed)
      ? d.prioritiesFollowed.filter(isObj).map((p) => ({
          priority: str(p.priority, "", false),
          status: oneOf(p.status, ["done", "partly", "not yet", "unclear"] as const, "unclear"),
          note: str(p.note, "", false),
        })).filter((p) => p.priority).slice(0, 3)
      : [],
    nextTip: str(d.nextTip, "nextTip", false),
  };
}
