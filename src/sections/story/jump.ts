/* What is promoted goes with the visitor from the meeting table: when the page goes on to the next room, the one in the
   middle of the table's three (TablePick.tsx) does not stay behind. It jumps off the table and lands where the engine has
   its traveller stand (.traveler, Yours.tsx); on the way back it jumps on again. One thing, all the way. */
import { useEffect, useRef } from 'react';
import { lies, pageY } from '../../engine/page';
import { calm } from '../hero/clock';
import { knock, smooth } from '../hero/timeline';

const LONG = .82, FOOT = .86;                                  /* seconds in the air; where in its picture the thing touches the ground */
const clamp = (v: number) => Math.min(1, Math.max(0, v)), mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** Give the ref to the picture that is the thing just now, of the table's three the one in the middle (TablePick.tsx):
    it is read on every frame. */
export function useJump() {
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    let thing = ref.current!;
    const room = thing.closest<HTMLElement>('.r0')!, rail = room.parentElement!, table = thing.closest<HTMLElement>('.whoTalk')!, tour = lies(room.closest<HTMLElement>('#tour')!);
    const traveler = document.querySelector<HTMLElement>('.traveler')!, still = calm();
    let id = 0, last = performance.now(), t = 0, k = -1, to = 0, was = 0, landed = -9, stood = false;
    /* gone: how far it has left the table; its shadow goes with it (lime-table.css) */
    const leave = (n: HTMLElement, gone: number) => {
      n.style.visibility = gone > 0 ? 'hidden' : '';
      const on = n.closest<HTMLElement>('.whoLit')!.style;
      if (gone > 0) on.setProperty('--here', (1 - smooth(clamp(gone / .25))).toFixed(3)); else on.removeProperty('--here');
    };
    const tidy = (yours: HTMLElement | null) => { leave(thing, 0); traveler.style.removeProperty('--landed'); if (yours) yours.style.transform = yours.style.opacity = yours.style.visibility = yours.style.filter = ''; k = -1; stood = false; };
    const frame = (now: number) => {
      id = requestAnimationFrame(frame);
      const dt = Math.min(.05, (now - last) / 1000), y = pageY(now); last = now; t += dt;
      if (y > tour.top + tour.high + innerHeight * .5 || y < tour.top - innerHeight * 1.5) { table.classList.add('away'); return; }
      /* the ref may have gone to another picture (the table's three, TablePick.tsx: the one in the middle): the one it left is seen again */
      const at = ref.current, yours = traveler.querySelector<HTMLElement>('.stYours');
      if (at && at !== thing) { leave(thing, 0); thing = at; stood = false; }
      if (!yours || !thing.offsetParent) { if (k >= 0) tidy(yours); return; }
      /* how far the first room has slid away; out of sight it no longer says */
      const box = rail.getBoundingClientRect(), slid = box.left - room.getBoundingClientRect().left, u = room.style.visibility === 'hidden' ? 1 : clamp(Math.abs(slid) / box.width);
      if (u < .001) to = 0; else if (u > .999 || u > was) to = 1; else if (u < was) to = 0;
      was = u;
      const before = k;
      k = k < 0 || still ? to : to ? Math.min(1, k + dt / LONG) : Math.max(0, k - dt / LONG);
      if (k === 1 && before >= 0 && before < 1) landed = t;
      const give = still ? 0 : knock(t, landed, .16, 21, 7), stands = (k === 0 || k === 1) && Math.abs(give) <= .002;
      table.classList.toggle('away', u === 1);
      if (stood && stands && k === before) return;
      stood = stands;
      leave(thing, k);
      /* (on the table, where the engine hides its traveller, it is there as well, all but clear, so that the browser has it drawn
         when it sets out) */
      yours.style.visibility = 'visible';
      yours.style.opacity = k > 0 ? '' : '.002';
      traveler.style.setProperty('--landed', String(clamp((k - .7) / .3)));
      if (k === 0) { yours.style.filter = ''; return; }
      if (k === 1) { yours.style.filter = ''; yours.style.transform = stands ? 'none' : `scale(${1 + give * .6},${1 - give})`; return; }
      /* from its place on the table (as if the room stood still) to where the traveller is */
      const a = thing.getBoundingClientRect(), b = traveler.getBoundingClientRect(), s = b.width / traveler.offsetWidth || 1;
      const way = smooth(k), air = Math.sin(Math.PI * k), size = mix(a.height, b.height, way);
      const x = mix(a.left + slid + a.width / 2, b.left + b.width / 2, way);
      const down = mix(a.top + a.height * FOOT, b.top + b.height * FOOT, k ** 2.1) - air * box.height * .13;
      const dx = (x - b.left - b.width / 2) / s, dy = (down - b.top - b.height * FOOT) / s, long = air * .07;
      yours.style.transform = `translate(${dx.toFixed(2)}px,${dy.toFixed(2)}px) rotate(${(-26 * Math.sin(Math.PI * 2 * k ** .8)).toFixed(2)}deg) scale(${size / b.height * (1 - long)},${size / b.height * (1 + long)})`;
      /* in the rooms it is a little stronger in colour (site.css, .traveler img): it gets there on the way */
      yours.style.filter = `saturate(${mix(1 / 1.15, 1, way).toFixed(3)}) brightness(${mix(1 / 1.06, 1, way).toFixed(3)})`;
    };
    id = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(id); tidy(traveler.querySelector('.stYours')); };
  }, []);
  return ref;
}
