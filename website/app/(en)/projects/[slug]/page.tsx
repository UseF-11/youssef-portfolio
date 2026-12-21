import type { Metadata } from "next";
import { ProjectPage } from "@/components/pages/ProjectPage";
import { getContent } from "@/content";
import { alternates } from "@/lib/metadata";

type Props = { params: Promise<{ slug: string }> };

const { projects } = getContent("en");

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  return p ? { title: p.title, description: p.tagline, alternates: alternates("en", `/projects/${slug}`) } : {};
}

export default async function Page({ params }: Props) {
  return <ProjectPage lang="en" slug={(await params).slug} />;
}
