"use client";
import type { ApiError } from "./types";

export class RequestError extends Error {
  constructor(public code: string, message: string) {
    super(message);
  }
}

/**
 * POST multipart data to one of our API routes and return its JSON, with friendly errors.
 * Uses XHR so we can report real upload progress (fetch can't).
 */
export function postForm<T>(url: string, form: FormData, opts: { onUploaded?: () => void; onProgress?: (f: number) => void; signal?: AbortSignal } = {}): Promise<T> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);
    xhr.responseType = "text";
    xhr.timeout = 90_000;
    xhr.upload.onprogress = (e) => e.lengthComputable && opts.onProgress?.(e.loaded / e.total);
    xhr.upload.onload = () => opts.onUploaded?.();
    opts.signal?.addEventListener("abort", () => xhr.abort());
    xhr.onerror = () => reject(new RequestError("offline", "We couldn't reach AAKSHA. Please check your internet connection and try again."));
    xhr.ontimeout = () => reject(new RequestError("timeout", "The analysis took too long. Please try again."));
    xhr.onabort = () => reject(new DOMException("Aborted", "AbortError"));
    xhr.onload = () => {
      let body: unknown = null;
      try {
        body = JSON.parse(xhr.responseText);
      } catch {
        /* non-JSON (e.g. a platform error page) */
      }
      if (xhr.status >= 200 && xhr.status < 300 && body) return resolve(body as T);
      const err = (body as ApiError | null)?.error;
      if (err?.message) return reject(new RequestError(err.code, err.message));
      if (xhr.status === 413) return reject(new RequestError("too_large", "That photograph is too large to upload. Please choose a smaller one."));
      reject(new RequestError("server", "Something went wrong on our side. Please try again in a moment."));
    };
    xhr.send(form);
  });
}
