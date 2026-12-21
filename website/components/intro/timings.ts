/**
 * Visor boot intro timing, in seconds from the start. Change a stage's start to
 * make it longer or shorter: everything inside a stage is placed as a fraction
 * of its length, so it stretches with it. `speed` scales the whole sequence
 * (2 = twice as fast).
 */
export const TIMINGS = {
  speed: 1,
  ignite: 0, //    1 · the Y node draws itself, snap, radar ring
  pipeline: 0.6, // 2 · laser sweep → visor outline, scanline
  lock: 1.4, //    3 · lock-on, AGENT ONLINE //, the visor flies onto his face
  split: 2.0, //   4 · flash, the screen parts along the visor line
  land: 2.6, //    5 · hero land-in
  end: 3.0,
};

export type Timings = typeof TIMINGS;
export type Stage = 1 | 2 | 3 | 4 | 5;

export function makeTimeline(t: Timings = TIMINGS) {
  const s = [t.ignite, t.pipeline, t.lock, t.split, t.land, t.end].map((v) => v / t.speed);
  const len = (stage: Stage) => s[stage] - s[stage - 1];
  return {
    /** absolute time (s) at fraction `f` of a stage */
    at: (stage: Stage, f = 0) => s[stage - 1] + len(stage) * f,
    /** a duration (s) as a fraction of a stage's length */
    dur: (stage: Stage, f: number) => len(stage) * f,
    end: s[5],
  };
}

export const INTRO_KEY = "youssef_visor_intro_seen";
