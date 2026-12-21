import type { Metadata } from "next";
import { ProjectPage } from "@/components/pages/ProjectPage";
import { getContent } from "@/content";
import { alternates } from "@/lib/metadata";

type Props = { params: Promise<{ slug: string }> };

const { projects } = getContent("ar");

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  return p ? { title: p.title, description: p.tagline, alternates: alternates("ar", `/projects/${slug}`) } : {};
}

export default async function Page({ params }: Props) {
  return <ProjectPage lang="ar" slug={(await params).slug} />;
}
