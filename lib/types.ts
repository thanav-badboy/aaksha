export const GOALS = [
  { id: "portrait", label: "Portrait", hint: "One person, face and expression matter most" },
  { id: "social", label: "Social media", hint: "Eye-catching, scroll-stopping, works on a phone screen" },
  { id: "travel", label: "Travel", hint: "Places, landmarks, people within a scene" },
  { id: "professional", label: "Professional", hint: "Profile photos, work headshots, clean and credible" },
  { id: "casual", label: "Casual", hint: "Everyday moments with friends, family, food" },
  { id: "group", label: "Group", hint: "Two or more people, everyone visible and included" },
  { id: "creative", label: "Creative", hint: "Mood, experiments, unusual angles" },
] as const;

export type GoalId = (typeof GOALS)[number]["id"];

export const RATINGS = ["strong", "good", "needs work", "unclear"] as const;
export type Rating = (typeof RATINGS)[number];

/** One piece of coaching advice: what, why, how, and what changes. */
export interface Recommendation {
  title: string;
  issue: string;
  why: string;
  action: string;
  benefit: string;
}

export interface Analysis {
  imageUsable: boolean;
  unusableReason: string;
  sceneSummary: string;
  peopleVisible: boolean;
  overall: { headline: string; summary: string; strengths: string[] };
  goalFit: { rating: Rating; explanation: string };
  composition: {
    rating: Rating;
    subjectPlacement: string;
    visualBalance: string;
    framing: string;
    cameraAngle: string;
    background: string;
    recommendations: Recommendation[];
  };
  lighting: {
    rating: Rating;
    lightSource: string;
    direction: string;
    quality: "soft" | "harsh" | "mixed" | "unclear";
    shadows: string;
    recommendations: Recommendation[];
  };
  pose: {
    applicable: boolean;
    positioning: string;
    bodyOrientation: string;
    hands: string;
    expression: string;
    recommendations: Recommendation[];
  };
  priorities: Recommendation[];
  retakeSteps: string[];
  checklist: string[];
  tips: { term: string; explanation: string }[];
  uncertainties: string[];
}

export type Change = "better" | "same" | "worse" | "unclear";

export interface Comparison {
  sameScene: boolean;
  verdict: "improved" | "mixed" | "similar" | "declined";
  headline: string;
  summary: string;
  areas: { area: string; change: Change; observation: string }[];
  prioritiesFollowed: { priority: string; status: "done" | "partly" | "not yet" | "unclear"; note: string }[];
  nextTip: string;
}

export interface ApiError {
  error: { code: string; message: string };
}

/** Metadata saved in the browser. Never contains the photograph itself. */
export interface SessionRecord {
  id: string;
  createdAt: string;
  goal: GoalId;
  headline: string;
  summary: string;
  ratings: { composition: Rating; lighting: Rating; goalFit: Rating };
  priorities: string[];
  comparison?: { verdict: Comparison["verdict"]; headline: string };
  demo?: boolean;
}
