import type { Metadata } from "next";
import { SurveiApp } from "@/survei/SurveiApp";

export const metadata: Metadata = {
  title: "Survei Interaktif — Sketchbook Universe",
  description:
    "Survei MEEGA+ 45 butir untuk pengalaman bermain dan belajar AI di Sketchbook Universe.",
};

export default function SurveiPage() {
  return <SurveiApp />;
}
