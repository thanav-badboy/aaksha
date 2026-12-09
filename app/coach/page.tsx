import type { Metadata } from "next";
import CoachSession from "@/components/CoachSession";

export const metadata: Metadata = { title: "Photography session" };

export default function CoachPage() {
  return <CoachSession />;
}
