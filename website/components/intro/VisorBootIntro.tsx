import { INTRO_KEY, makeTimeline } from "./timings";
import { VisorBootOverlay } from "./VisorBootOverlay";

/**
 * "Visor boot" opening intro (~3s). Drop it in right before <Hero /> on the page:
 *
 *   <VisorBootIntro />
 *   <Hero />
 *
 * Plays once per browser session (sessionStorage "youssef_visor_intro_seen").
 * `forceShow`, or `?intro=1` in the address, plays it every time.
 * Reduced motion: never plays. Timing: TIMINGS in ./timings.ts.
 *
 * The inline script runs before the first paint and decides whether it plays.
 * It marks <html> with `intro-skip`, or with `intro intro-veil intro-hold`:
 * classes that hold the hero portrait, text, nav and Mini Youssef until the
 * reveal ("Visor boot intro" in globals.css). The overlay then takes over.
 */
export function VisorBootIntro({ forceShow = false }: { forceShow?: boolean }) {
  // if scripts stall, the hero is let go anyway, a little after the intro would have ended
  const failsafe = Math.round((makeTimeline().end + 2) * 1000);
  const script = `(function(){var d=document.documentElement;try{
var force=${forceShow ? "true" : "false"}||/[?&]intro=1(&|$)/.test(location.search);
if(matchMedia('(prefers-reduced-motion: reduce)').matches||(!force&&sessionStorage.getItem('${INTRO_KEY}'))){d.classList.add('intro-skip');return}
d.classList.add('intro','intro-cut','intro-veil','intro-hold');
setTimeout(function(){d.classList.remove('intro-veil','intro-hold')},${failsafe});
}catch(e){d.classList.add('intro-skip')}})()`;

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: script }} />
      <VisorBootOverlay />
    </>
  );
}
