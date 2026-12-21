import type { Metadata } from "next";
import { CVPage } from "@/components/pages/CVPage";
import { getContent } from "@/content";
import { alternates } from "@/lib/metadata";

const { profile, ui } = getContent("en");

export const metadata: Metadata = {
  title: ui.cv.title,
  description: `${profile.name} — ${profile.title}. ${ui.cv.description}`,
  alternates: alternates("en", "/cv"),
};

export default function Page() {
  return <CVPage lang="en" />;
}
