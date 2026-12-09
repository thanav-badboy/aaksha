# AAKSHA — AI-powered personal photography coach

*See better. Frame better. Capture beautifully.*

Upload or capture a photo, choose a goal (portrait, social, travel, professional, casual, group, creative) and get
image-specific coaching from Google Gemini on composition, lighting, pose and background. You then get three priorities,
a retake plan and a checklist, and can compare a retake against the original.

## Run locally

```bash
npm install
cp .env.example .env.local   # then put your key in GEMINI_API_KEY
npm run dev                  # http://localhost:3000
```

Production build: `npm run build && npm start`. Checks: `npm run lint`, `npx tsc --noEmit`.

## Environment variables

| Name | Required | Notes |
| --- | --- | --- |
| `GEMINI_API_KEY` | yes | Server-side only. Get one at https://aistudio.google.com/apikey |
| `GEMINI_MODEL` | no | Defaults to `gemini-3.8-flash` (the only model checked so far). Another model must support image input and structured JSON output. |

## Deploy to Vercel

1. Push the repo to GitHub (`.env.local` is git-ignored).
2. Import it in Vercel. The framework (Next.js) is detected automatically.
3. Add `GEMINI_API_KEY` (and optionally `GEMINI_MODEL`) under **Settings → Environment Variables**.
4. Deploy. The API routes run as Node functions with `maxDuration = 60`.

## How it works

- `app/api/analyze` and `app/api/compare` are server routes. They check the goal and size limits, sniff the real image type from
  its first bytes, call Gemini with a JSON schema (`lib/prompts.ts`), then validate the reply (`lib/validation.ts`) before
  returning it. If the reply is malformed, or Gemini returns a temporary 500/503/504, the route retries once and then shows an
  error. It never falls back to made-up results.
- `lib/gemini.ts` calls Google's official OpenAI-compatible Gemini endpoint
  (`https://generativelanguage.googleapis.com/v1beta/openai/chat/completions`) with plain `fetch`, sending the key as
  `Authorization: Bearer <GEMINI_API_KEY>` from the server only. Photos are sent as base64 data URLs.
- If your environment reaches the internet through an HTTPS proxy, start Node with `NODE_USE_ENV_PROXY=1`
  (Node ≥ 22.21): Node's built-in `fetch` otherwise ignores `HTTPS_PROXY`. Vercel and most local machines don't need this.
- Photos are resized in the browser to ≤1600 px JPEG (which also strips EXIF/GPS), staying under Vercel's 4.5 MB request limit.
- Session history keeps text summaries only, in `localStorage`. Photos are never stored, and the server never logs image data.
- The camera is requested (video only, no mic) only after the user taps **Use camera**, and is released when the camera view closes.

## Structure

```
app/            page.tsx (home) · coach/ · learn/ · history/ · api/analyze · api/compare
components/     Hero, CapabilityDemo, CoachSession, GoalSelector, PhotoUploader, CameraCapture,
                AnalysisProgress, AnalysisResults, CompositionAnalysis, LightingAnalysis,
                PoseRecommendations, ImprovementGuide, RetakeCompare, SessionHistory, …
lib/            gemini.ts · prompts.ts · validation.ts · types.ts · image.ts · history.ts · client.ts
```

Homepage photography is loaded from Unsplash. Each image has a styled placeholder in case it fails to load.
