"use client";
import { MotionConfig } from "framer-motion";

export default function MotionProvider({ children }: { children: React.ReactNode }) {
  // Respects the OS "reduce motion" setting for every animation in the app.
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
