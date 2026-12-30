/* Whether the page is on its way from one screen to the next. Stops.tsx, which carries it, says so here; where it is
   moved by hand (a touch screen, the scrollbar, a link) the scroll itself does. On the way every frame belongs to what
   moves: whatever can wait (the canvas in its frame, something large to be read in) waits until the page stands. */
let on = false, timer = 0;
const heard = new Set<(on: boolean) => void>();

export const travelling = () => on;
/** f is told when the page sets out and when it stands again; what comes back ends that */
export const onTravel = (f: (on: boolean) => void) => { heard.add(f); return () => { heard.delete(f); }; };
/** the page sets out, or stands (for the eye: the last few pixels of a way do not count) */
export function travel(now: boolean) {
  clearTimeout(timer);
  if (now !== on) { on = now; heard.forEach(f => f(on)); }
}
/** it has been scrolled by hand: it is on its way until no scroll has been heard for a moment */
export function byHand() { travel(true); timer = window.setTimeout(travel, 140, false); }
