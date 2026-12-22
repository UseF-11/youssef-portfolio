import { Fragment, type ReactNode } from "react";
import { textDir } from "@/lib/i18n";

// One English stretch inside Arabic: "Mini Youssef", "Claude Code 101", an email, a link. It starts with a
// word that has a letter in it and leaves out the punctuation after it, which belongs to the Arabic sentence.
const LATIN_WORD = "[A-Za-z0-9\\u00C0-\\u024F](?:[\\w\\u00C0-\\u024F.@:/+#&'’%?=~-]*[\\w\\u00C0-\\u024F/+#%])?";
const LATIN = new RegExp(`(?=[0-9]*[A-Za-z\\u00C0-\\u024F])${LATIN_WORD}(?: (?:& )?${LATIN_WORD})*`, "g");
const ARABIC = /[\u0600-\u06FF]+(?: [\u0600-\u06FF]+)*/g;
const LINK = /(https?:\/\/[^\s،]*[\w/]|[\w.+-]+@[\w-]+(?:\.[\w-]+)+|\b(?:www\.)?(?:github|linkedin)\.com\/[\w./-]*[\w/])/;

/** Links and emails in the text become clickable. */
function withLinks(text: string): ReactNode {
  return text.split(LINK).map((part, i) => {
    if (i % 2 === 0) return part;
    const href = part.includes("@") && !part.includes("/") ? `mailto:${part}` : /^https?:/.test(part) ? part : `https://${part}`;
    return (
      <a key={i} href={href} target={href.startsWith("mailto:") ? undefined : "_blank"} rel="noreferrer" className="underline decoration-current/40 underline-offset-2 hover:decoration-current">
        {part}
      </a>
    );
  });
}

/**
 * Text that mixes Arabic and English, for an element with dir={textDir(text)}. Each stretch in the other
 * language is isolated: without that, the browser joins "Youssef، AI Engineer" into one English phrase and
 * shows it backwards, and splits a bracket around "(AI Engineer)". Short names also stay on one line.
 */
export function MixedText({ text, links = false }: { text: string; links?: boolean }) {
  const rtl = textDir(text) === "rtl";
  const show = (part: string) => (links ? withLinks(part) : part);
  const out: ReactNode[] = [];
  let end = 0;
  for (const match of text.matchAll(rtl ? LATIN : ARABIC)) {
    out.push(<Fragment key={end}>{show(text.slice(end, match.index))}</Fragment>);
    end = match.index + match[0].length;
    out.push(
      <bdi key={`b${match.index}`} dir={rtl ? "ltr" : "rtl"} className={match[0].length <= 24 ? "whitespace-nowrap" : undefined}>
        {show(match[0])}
      </bdi>,
    );
  }
  out.push(<Fragment key="end">{show(text.slice(end))}</Fragment>);
  return <>{out}</>;
}
