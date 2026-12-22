import { profile } from "@/content/profile";

/** Starts the hero portrait's download before the page is laid out: the one for the look that <head> has just picked. */
export function PortraitPreload() {
  const { src, cutout = src, cutoutLight = cutout } = profile.portrait;
  const script = `(function(){var l=document.createElement('link');l.rel='preload';l.as='image';l.setAttribute('fetchpriority','high');l.href=document.documentElement.classList.contains('light')?'${cutoutLight}':'${cutout}';document.head.appendChild(l)})()`;
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
