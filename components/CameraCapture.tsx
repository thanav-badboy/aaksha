"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Camera, RefreshCw, X } from "lucide-react";
import Viewfinder from "./Viewfinder";

type Status = "starting" | "live" | "error";

/**
 * Full-screen camera. Only mounted after the user explicitly chooses "Use camera".
 * Video only — no microphone. All tracks are stopped when it closes.
 */
export default function CameraCapture({ onCapture, onClose }: { onCapture: (blob: Blob) => void; onClose: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [status, setStatus] = useState<Status>("starting");
  const [error, setError] = useState("");
  const [facing, setFacing] = useState<"environment" | "user">("environment");
  const [flash, setFlash] = useState(false);

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function start() {
      stop();
      setStatus("starting");
      if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
        setError("Camera access needs a secure (https) connection and a supported browser. You can still upload a photo instead.");
        setStatus("error");
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: facing }, width: { ideal: 1920 }, height: { ideal: 1080 } },
          audio: false,
        });
        if (cancelled) return stream.getTracks().forEach((t) => t.stop());
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        setStatus("live");
      } catch (e) {
        const name = (e as DOMException)?.name;
        setError(
          name === "NotAllowedError" || name === "SecurityError"
            ? "Camera permission was declined. To use it, allow camera access in your browser's site settings — or simply upload a photo instead."
            : name === "NotFoundError" || name === "OverconstrainedError"
              ? "We couldn't find a camera on this device. You can upload a photo instead."
              : name === "NotReadableError"
                ? "Your camera is being used by another app. Close it and try again, or upload a photo."
                : "The camera couldn't be started. You can upload a photo instead.",
        );
        setStatus("error");
      }
    }
    start();
    return () => {
      cancelled = true;
      stop();
    };
  }, [facing, stop]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function capture() {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = v.videoWidth;
    canvas.height = v.videoHeight;
    const ctx = canvas.getContext("2d")!;
    if (facing === "user") {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(v, 0, 0);
    setFlash(true);
    canvas.toBlob((b) => {
      if (!b) return;
      stop();
      onCapture(b);
    }, "image/jpeg", 0.92);
  }

  return (
    <motion.div role="dialog" aria-modal="true" aria-label="Take a photo" className="fixed inset-0 z-[80] flex flex-col bg-[#0f0e0c] text-paper" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="flex h-16 items-center justify-between px-5">
        <span className="font-mono text-[0.65rem] uppercase tracking-[0.2em] text-paper/60">Camera · photo only, no audio</span>
        <button onClick={onClose} className="flex h-11 w-11 items-center justify-center" aria-label="Close camera"><X strokeWidth={1.5} /></button>
      </div>
      <div className="relative mx-auto flex w-full max-w-4xl flex-1 items-center justify-center overflow-hidden px-3">
        {status !== "error" ? (
          <div className="relative max-h-full w-full">
            <video ref={videoRef} playsInline muted className={`max-h-[70vh] w-full object-contain ${facing === "user" ? "-scale-x-100" : ""}`} />
            {status === "live" && <Viewfinder />}
            {status === "starting" && <p className="absolute inset-0 flex items-center justify-center text-sm text-paper/60">Waiting for camera permission…</p>}
            {flash && <motion.div className="absolute inset-0 bg-white" initial={{ opacity: 0.9 }} animate={{ opacity: 0 }} transition={{ duration: 0.4 }} />}
          </div>
        ) : (
          <div className="max-w-sm text-center" role="alert">
            <Camera className="mx-auto text-paper/40" size={36} strokeWidth={1} />
            <p className="mt-5 leading-relaxed text-paper/85">{error}</p>
            <button onClick={onClose} className="btn mt-8 bg-paper text-ink">Upload a photo instead</button>
          </div>
        )}
      </div>
      {status !== "error" && (
        <div className="flex items-center justify-center gap-10 py-8">
          <span className="w-11" />
          <button onClick={capture} disabled={status !== "live"} aria-label="Take photo" className="group flex h-20 w-20 items-center justify-center rounded-full border-2 border-paper disabled:opacity-40">
            <span className="h-[3.9rem] w-[3.9rem] rounded-full bg-paper transition-transform group-active:scale-90" />
          </button>
          <button onClick={() => setFacing((f) => (f === "user" ? "environment" : "user"))} aria-label="Switch camera" className="flex h-11 w-11 items-center justify-center rounded-full border border-paper/30">
            <RefreshCw size={18} strokeWidth={1.5} />
          </button>
        </div>
      )}
    </motion.div>
  );
}
