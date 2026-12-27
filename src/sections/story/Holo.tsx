/* On the meeting table: a small lamp, and in its light, clear of the table, what the visitor is asked for: a paper clip
   and the words under it. All of it stands inside the engine's own button (.tableLink), whose text stays there for those
   who listen; here it is only seen. Styles: story.css, "the hologram".
   When the page goes on to the next room the clip does not stay behind: it jumps out of the light and lands where the
   engine has its traveller (.traveler, Yours.tsx) stand; on the way back it jumps in again. One clip, all the way. */
import { useEffect, useRef } from 'react';
import { calm } from '../hero/clock';
import { knock, smooth } from '../hero/timeline';
import { CLIP } from './Yours';

const LONG = .82, FOOT = .86;                                  /* seconds in the air; where in its picture the clip touches the ground */
const clamp = (v: number) => Math.min(1, Math.max(0, v)), mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** The clip in the light: give the ref to its picture. Also used by the three panes (TablePick.tsx). */
export function useJump() {
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const thing = ref.current!, room = thing.closest<HTMLElement>('.r0')!, rail = document.querySelector('.rail')!;
    const traveler = document.querySelector<HTMLElement>('.traveler')!, still = calm();
    let id = 0, last = performance.now(), t = 0, k = -1, to = 0, was = 0, landed = -9;
    const tidy = (yours: HTMLElement | null) => { thing.style.visibility = ''; traveler.style.removeProperty('--landed'); if (yours) yours.style.transform = yours.style.visibility = ''; k = -1; };
    const frame = (now: number) => {
      id = requestAnimationFrame(frame);
      const dt = Math.min(.05, (now - last) / 1000), yours = traveler.querySelector<HTMLElement>('.stYours'); last = now; t += dt;
      if (!thing.offsetParent || !yours) { if (k >= 0) tidy(yours); return; }
      const box = rail.getBoundingClientRect();
      if (box.bottom < -innerHeight * .5 || box.top > innerHeight * 1.5) return;
      /* how far the first room has slid away; out of sight it no longer says */
      const slid = box.left - room.getBoundingClientRect().left, u = room.style.visibility === 'hidden' ? 1 : clamp(Math.abs(slid) / box.width);
      if (u < .001) to = 0; else if (u > .999 || u > was) to = 1; else if (u < was) to = 0;
      was = u;
      const before = k;
      k = k < 0 || still ? to : to ? Math.min(1, k + dt / LONG) : Math.max(0, k - dt / LONG);
      if (k === 1 && before >= 0 && before < 1) landed = t;
      thing.style.visibility = k > 0 ? 'hidden' : '';
      yours.style.visibility = k > 0 ? 'visible' : 'hidden';
      traveler.style.setProperty('--landed', String(clamp((k - .7) / .3)));
      if (k === 0) return;
      const give = still ? 0 : knock(t, landed, .16, 21, 7);
      if (k === 1) { yours.style.transform = Math.abs(give) > .002 ? `scale(${1 + give * .6},${1 - give})` : 'none'; return; }
      /* from its place in the light (as if the room stood still) to where the traveller is */
      const a = thing.getBoundingClientRect(), b = traveler.getBoundingClientRect(), s = b.width / traveler.offsetWidth || 1;
      const way = smooth(k), air = Math.sin(Math.PI * k), size = mix(a.height, b.height, way);
      const x = mix(a.left + slid + a.width / 2, b.left + b.width / 2, way);
      const y = mix(a.top + a.height * FOOT, b.top + b.height * FOOT, k ** 2.1) - air * box.height * .13;
      const dx = (x - b.left - b.width / 2) / s, dy = (y - b.top - b.height * FOOT) / s, long = air * .07;
      yours.style.transform = `translate(${dx.toFixed(2)}px,${dy.toFixed(2)}px) rotate(${(-26 * Math.sin(Math.PI * 2 * k ** .8)).toFixed(2)}deg) scale(${size / b.height * (1 - long)},${size / b.height * (1 + long)})`;
    };
    id = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(id); tidy(traveler.querySelector('.stYours')); };
  }, []);
  return ref;
}

export default function Holo() {
  const thing = useJump();
  return (
    <span className="stHolo" aria-hidden="true">
      <i className="hoSpill" /><i className="hoPad" /><i className="hoBeam" />
      <span className="hoFloat"><span className="hoPane">
        <span className="hoThing"><img ref={thing} src={CLIP} alt="" draggable={false} /></span>
        <b>Paste your<br />product here<i className="stCaret" /></b>
      </span></span>
    </span>
  );
}
