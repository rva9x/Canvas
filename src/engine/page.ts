/* How far the page is scrolled and where its screens lie on it, for everything that is drawn on every frame. Asked of the
   browser, such a question has it bring the whole page up to date if anything was written since the last one; a dozen
   things that each asked and then wrote had it do so a dozen times a frame. Here it is asked once a frame, by whoever
   comes first, and where a screen lies is only looked up again when one of them has changed its height. */
let frame = -1, at = 0, fine = 0, stale = false;

export type Lies = { /** from the top of the page */ top: number; high: number };
const kept = new Map<HTMLElement, Lies>();
/** How often a screen of the page has changed its height. */
export let turns = 0;
const sizes = new ResizeObserver(() => { stale = true; turns++; });
const look = () => {
  const y = scrollY; stale = false;
  kept.forEach((p, n) => { const r = n.getBoundingClientRect(); p.top = r.top + y; p.high = r.height; });
};

/** How far the page is scrolled in this frame. now: the time that all callbacks of a frame are given. */
export function pageY(now: number) {
  if (now !== frame) { frame = now; at = fine = scrollY; if (stale) look(); }
  return at;
}
/** The same before the browser has put it on a whole pixel, for what is reckoned from it. */
export const pageExact = (now: number) => { pageY(now); return fine; };
/** Stops.tsx has just moved the page: to where, and where it now stands. */
export function pageAt(now: number, to: number) { frame = now; at = scrollY; fine = Math.abs(to - at) < 1.5 ? to : at; if (stale) look(); }

/** Where a screen lies. What is given back is kept up to date: hold on to it. For what stands in the flow of the page; not
    for something that is held in the window or moved. */
export function lies(n: HTMLElement): Lies {
  let p = kept.get(n);
  if (!p) {
    if (!kept.size) document.querySelectorAll('.journey main>*').forEach(s => sizes.observe(s));
    kept.set(n, p = { top: 0, high: 0 }); sizes.observe(n); look();
  }
  return p;
}
