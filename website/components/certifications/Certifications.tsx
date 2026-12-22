import { SampleTag, SectionHeading } from "@/components/ui/Content";
import { getContent, site } from "@/content";
import type { Lang } from "@/lib/i18n";
import { CertificateGallery } from "./CertificateGallery";

export function Certifications({ lang }: { lang: Lang }) {
  const { certifications, ui } = getContent(lang);
  const t = ui.certifications;
  if (!certifications.length) return null;
  return (
    <section id="certifications" data-section="certifications" aria-labelledby="certifications-title" className="stone relative border-t border-white/[0.06] bg-ink py-28 sm:py-36 light:border-0 light:py-20 light:sm:py-28">
      <div className="shell">
        <SectionHeading
          id="certifications-title"
          index="05"
          kicker={t.kicker}
          title={t.title}
          intro={t.intro}
          aside={
            certifications.some((c) => c.sample) ? (
              <SampleTag label="Placeholders — not real credentials" className="mt-4" />
            ) : null
          }
        />
        <CertificateGallery items={certifications} filterThreshold={site.certificateFilterThreshold} />
      </div>
    </section>
  );
}
