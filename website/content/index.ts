/**
 * Single entry point for content. `getContent(lang)` applies `site.showSampleContent`
 * and lays the Arabic texts (./ar) over the English entries, so UI components never
 * think about sample filtering or languages.
 *
 * Server components: getContent(lang). Client components: useContent().
 */
import type { Lang } from "@/lib/i18n";
import type { AssistantContent, Certification, ExperienceEntry, Profile, Project, SkillCategory } from "@/lib/types/content";
import * as ar from "./ar";
import { assistant } from "./assistant";
import { certifications } from "./certifications";
import { experience } from "./experience";
import { navItems, profile, site } from "./profile";
import { projects } from "./projects";
import { skillCategories } from "./skills";
import { ui, type UiText } from "./ui";

export { site };

export interface Content {
  lang: Lang;
  ui: UiText;
  profile: Profile;
  education: Profile["about"]["education"];
  navItems: { id: string; label: string }[];
  projects: Project[];
  certifications: Certification[];
  experience: ExperienceEntry[];
  skillCategories: SkillCategory[];
  assistant: AssistantContent;
}

const visible = <T extends { sample?: boolean }>(items: T[]) =>
  site.showSampleContent ? items : items.filter((i) => !i.sample);

const en: Content = {
  lang: "en",
  ui: ui.en,
  profile,
  education: visible(profile.about.education),
  navItems: [...navItems],
  projects: visible(projects),
  certifications: visible(certifications),
  experience: visible(experience),
  skillCategories: visible(skillCategories),
  assistant,
};

const profileAr: Profile = {
  ...profile,
  ...ar.profileAr,
  about: { ...profile.about, ...ar.profileAr.about },
  socials: profile.socials.map((s) => ({ ...s, label: ar.socialLabelsAr[s.kind] ?? s.label })),
};

const arabic: Content = {
  lang: "ar",
  ui: ui.ar,
  profile: profileAr,
  education: visible(profileAr.about.education),
  navItems: en.navItems.map((n) => ({ ...n, label: ar.navAr[n.id] ?? n.label })),
  projects: en.projects.map((p) => ({ ...p, ...ar.projectsAr[p.slug] })),
  certifications: en.certifications.map((c) => ({ ...c, category: ar.certificateCategoriesAr[c.category] ?? c.category })),
  experience: en.experience.map((e) => ({ ...e, ...ar.experienceAr[e.id] })),
  skillCategories: en.skillCategories.map((c) => ({ ...c, ...ar.skillsAr[c.id] })),
  assistant: {
    ...assistant,
    ...ar.assistantAr,
    cues: assistant.cues.map((c) => ({ ...c, message: ar.assistantAr.cues[c.section] ?? c.message })),
  },
};

export const getContent = (lang: Lang): Content => (lang === "ar" ? arabic : en);
