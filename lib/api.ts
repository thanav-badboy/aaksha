import "server-only";
import { CoachError, type InlineImage } from "./gemini";
import { MAX_REQUEST_BYTES, MAX_UPLOAD_BYTES, sniffImageType } from "./validation";

/** Read and verify one uploaded image from multipart form data. */
export async function readImage(form: FormData, field: string): Promise<InlineImage> {
  const file = form.get(field);
  if (!(file instanceof File) || file.size === 0) {
    throw new CoachError("no_image", "Please add a photograph first.", 400);
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new CoachError("too_large", "That photograph is too large to analyse (max 4 MB after resizing). Please choose a smaller one.", 413);
  }
  const data = Buffer.from(await file.arrayBuffer());
  const mimeType = sniffImageType(data);
  if (!mimeType) {
    throw new CoachError("bad_type", "That file isn't a JPG, PNG or WEBP image. Please choose a photograph.", 415);
  }
  return { mimeType, data };
}

export function errorResponse(err: unknown) {
  const e = err instanceof CoachError ? err : new CoachError("unknown", "Something went wrong. Please try again.", 500);
  if (!(err instanceof CoachError)) console.error(`[aaksha] unhandled: ${(err as Error)?.name}`);
  return Response.json({ error: { code: e.code, message: e.message } }, { status: e.status });
}

export async function readForm(req: Request): Promise<FormData> {
  const len = Number(req.headers.get("content-length") || 0);
  if (len > MAX_REQUEST_BYTES) {
    throw new CoachError("too_large", "The upload is too large. Please choose smaller photographs.", 413);
  }
  try {
    return await req.formData();
  } catch {
    throw new CoachError("bad_form", "The upload couldn't be read. Please try again.", 400);
  }
}
