"use client";
import { useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Camera, ImagePlus, RotateCcw, Trash2, Upload } from "lucide-react";
import CameraCapture from "./CameraCapture";
import Viewfinder from "./Viewfinder";
import { EASE } from "./Reveal";
import { preparePhoto, type PreparedPhoto } from "@/lib/image";
import { ACCEPT_ATTR, checkSourceFile } from "@/lib/validation";

export default function PhotoUploader({ photo, onPhoto, onRemove, title = "Add your photograph", disabled = false }: {
  photo: PreparedPhoto | null;
  onPhoto: (p: PreparedPhoto) => void;
  onRemove: () => void;
  title?: string;
  disabled?: boolean;
}) {
  const inputId = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function accept(source: Blob, name?: string) {
    setError("");
    const problem = checkSourceFile({ type: source.type, size: source.size, name });
    if (problem) return setError(problem);
    setBusy(true);
    try {
      onPhoto(await preparePhoto(source));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function onFiles(files: FileList | null) {
    const f = files?.[0];
    if (f) accept(f, f.name);
    if (fileRef.current) fileRef.current.value = "";
  }

  return (
    <div>
      <input ref={fileRef} id={inputId} type="file" accept={ACCEPT_ATTR} className="sr-only" onChange={(e) => onFiles(e.target.files)} disabled={disabled} />

      <AnimatePresence mode="wait" initial={false}>
        {photo ? (
          <motion.figure key={photo.url} initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }} animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }} exit={{ opacity: 0 }} transition={{ duration: 0.8, ease: EASE }} className="relative">
            <div className="relative flex max-h-[68vh] items-center justify-center overflow-hidden bg-sand">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.url} alt="Your selected photograph" className="max-h-[68vh] w-auto max-w-full object-contain" />
              <Viewfinder />
            </div>
            <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-ink-mute">{photo.width} × {photo.height} · ready</span>
              {!disabled && (
                <span className="flex gap-1">
                  <label htmlFor={inputId} className="btn !min-h-10 cursor-pointer !px-3 text-sm text-ink-soft hover:text-ink"><RotateCcw size={15} strokeWidth={1.5} /> Replace</label>
                  <button type="button" onClick={() => setCameraOpen(true)} className="btn !min-h-10 !px-3 text-sm text-ink-soft hover:text-ink"><Camera size={15} strokeWidth={1.5} /> Retake</button>
                  <button type="button" onClick={onRemove} className="btn !min-h-10 !px-3 text-sm text-ink-soft hover:text-rust"><Trash2 size={15} strokeWidth={1.5} /> Remove</button>
                </span>
              )}
            </figcaption>
          </motion.figure>
        ) : (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); onFiles(e.dataTransfer.files); }}
            className={`relative flex min-h-[340px] flex-col items-center justify-center border border-dashed px-6 py-12 text-center transition-colors duration-300 md:min-h-[440px] ${dragging ? "border-rust bg-rust/5" : "border-stone bg-paper/60"}`}
          >
            <Viewfinder grid={false} tone="dark" className="opacity-40" />
            {busy ? (
              <p className="text-sm text-ink-soft" role="status">Preparing your photo…</p>
            ) : (
              <>
                <ImagePlus size={30} strokeWidth={1} className="text-ink-mute" />
                <p className="mt-5 font-serif text-3xl">{title}</p>
                <p className="mt-2 max-w-xs text-sm text-ink-mute">Drag a photo here, choose one from your device, or take a new one.</p>
                <div className="mt-8 flex w-full max-w-xs flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center">
                  <label htmlFor={inputId} className="btn btn-primary cursor-pointer"><Upload size={17} strokeWidth={1.5} /> Upload photo</label>
                  <button type="button" onClick={() => setCameraOpen(true)} className="btn btn-ghost"><Camera size={17} strokeWidth={1.5} /> Use camera</button>
                </div>
                <p className="mt-6 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-ink-mute">JPG · PNG · WEBP · up to 15 MB</p>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {error && (
          <motion.p role="alert" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mt-3 border-l-2 border-rust pl-3 text-sm text-rust-deep">
            {error}
          </motion.p>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {cameraOpen && <CameraCapture onClose={() => setCameraOpen(false)} onCapture={(b) => { setCameraOpen(false); accept(b, "camera.jpg"); }} />}
      </AnimatePresence>
    </div>
  );
}
