/* What ScreenLinks.tsx and the screens it joins tell each other, frame by frame. A screen says here where its things are and
   how to draw them; while a link has hold of one, the screen leaves off what it would do by itself. */

/** Somebody of the crew between two screens (CrewBadges.tsx): a figure of their own (n, and body in it), which leaves the photograph on
    their badge or goes into it. x, y: where the feet are in there, in pixels of the 1440 frame; k: how large, as a part of tall;
    lean: how the badge hangs; crop: how much of the figure the photograph's edges cut off, in per cent, and round: its corners */
export type Hop = { who: number; i: number; on: boolean; n: HTMLElement; body: HTMLElement; cut: HTMLElement; /** as they were on the canvas, if that was another picture */ was?: HTMLImageElement;
  tall: number; x: number; y: number; k: number; lean: number; crop: number[]; round: number };

export const links = {
  /** a link has hold of the badges: they are not put up by themselves */
  crew: false,
  /** the badges. five: who comes from the canvas; bird: who goes on to the templates. measure: they hang still, and it is looked up where
      everybody's photograph is. away: somebody is out of it, or back (true: that is news). rise: the badges come up with the page, c: how
      much of the window their screen fills, 0 to 1. hit: somebody has jumped in, and the badge swings */
  badges: null as null | { pin: HTMLElement; stage: HTMLElement; five: Hop[]; bird: Hop; measure(): void; away(hop: Hop, on: boolean): boolean; rise(c: number): void; hit(hop: Hop): void },
  /** the template ring (TemplateRow.tsx). ready: it is in its place, without turning into it first. look: a link has let go of it, it may go on by itself.
      wave: the cards go by in one long wave, on (1) or back (-1); says how long that takes (ms), 0: there is none */
  tpl: null as null | { root: HTMLElement; ready(): void; draw(): void; look(): void; wave(dir: number): number },
  /** the three figures (Ours.tsx) are on their way: they do not come up by themselves */
  ours: false
};
