/* What stands on the meeting table goes with the visitor: when the page goes on to the next room the thing does not
   stay behind. It jumps off the lamp and lands where the engine has its traveller (.traveler, Yours.tsx) stand; on the
   way back it jumps on again. One thing, all the way (useJump: give its ref to the picture on the table).
   Also here: the table's one pane, a small lamp with a pane of light over it that shows the thing and asks for its
   link, for the addresses where the table does not ask what is promoted (?who=0, ?who=sheet). It stands inside the
   engine's own button (.tableLink), whose text stays there for those who listen. Styles: story.css, "the hologram". */
import { useEffect, useLayoutEffect, useRef } from 'react';
import { calm } from '../hero/clock';
import { knock, smooth } from '../hero/timeline';
import { useKindSet } from './kind';

const LONG = .82, FOOT = .86;                                  /* seconds in the air; where in its picture the thing touches the ground */
const clamp = (v: number) => Math.min(1, Math.max(0, v)), mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** The thing on the table: give the ref to its picture (TablePick.tsx, and the pane below). Of several pictures, to
    the one that is the thing just now: the ref is read on every frame. */
export function useJump() {
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    let thing = ref.current!;
    const room = thing.closest<HTMLElement>('.r0')!, rail = document.querySelector('.rail')!;
    const traveler = document.querySelector<HTMLElement>('.traveler')!, still = calm();
    let id = 0, last = performance.now(), t = 0, k = -1, to = 0, was = 0, landed = -9;
    const tidy = (yours: HTMLElement | null) => { thing.style.visibility = ''; traveler.style.removeProperty('--landed'); if (yours) yours.style.transform = yours.style.visibility = ''; k = -1; };
    const frame = (now: number) => {
      id = requestAnimationFrame(frame);
      /* the ref may have gone to another picture (the table's three, TablePick.tsx: the one in the middle): the one it left is seen again */
      const at = ref.current;
      if (at && at !== thing) { thing.style.visibility = ''; thing = at; }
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
  const thing = useJump(), set = useKindSet();
  /* the pane is only seen; the button's name is the engine's own text ("product"). When it is an app or a person the
     name says what the pane says */
  useLayoutEffect(() => {
    const link = thing.current?.closest('.tableLink');
    if (!link || set.id === 'product') return;
    link.setAttribute('aria-label', `Paste your ${set.link} here`);
    return () => link.removeAttribute('aria-label');
  }, [set]);
  return (
    <span className="stHolo" aria-hidden="true">
      <i className="hoSpill" /><i className="hoPad" /><i className="hoBeam" />
      <span className="hoFloat"><span className="hoPane">
        <span className="hoThing"><img ref={thing} src={set.obj} alt="" draggable={false} /></span>
        <b>Paste your<br />{set.link} here<i className="stCaret" /></b>
      </span></span>
    </span>
  );
}
