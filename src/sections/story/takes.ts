/* In the film room a transition is filmed. What is promoted stands on the turntable, and on each beat the turntable
   whips it round: it comes back as its next look (the headphones in white, in orange, then in their own lime; the
   phone asleep, at its sign-in, then saying hello; Blue without the headphones, from the side, then with them). For
   the headphones the three looks are the three takes of the finished cut in the next room, in the same order; the
   phone's and Blue's looks are their own three and do not match their cuts take for take (kind.ts: looks, film).
   The engine calls this on every frame with how far the traveller is from the turntable, in rooms: 0 when it stands
   on it, 1 and more when it is elsewhere or nothing may move. The thing is the picture in .traveler > .stYours
   (Yours.tsx); its own look is the last of the three, which is what it wears everywhere else. */
import { KIND_ROOMS, SETS, kindNow, type Kind } from './kind';

/* LEAD: how long it stands there before the first take (the room's flash comes 1.57 s after the room, about a second
   after the thing has landed). BEAT: from one look to the next. HOLD: how long its own look is held before it begins
   again. SPIN: how long the turn takes; the picture changes half way, when the thing is edge on */
const LEAD = 1.08, BEAT = 1.45, HOLD = 2.6, SPIN = .44, OWN = 2;

export function createTakes(traveler: HTMLElement) {
  if (!KIND_ROOMS) return null;
  let pic: HTMLImageElement | null = null, kind: Kind | null = null;
  let last = 0, clock = 0, stood = 0, look = OWN, turned = -9, cut = true, on = false;
  /* the turn that brings another look round */
  const turn = (to: number) => { look = to; turned = clock; cut = false; };
  const still = () => { if (pic) pic.style.transform = pic.style.filter = ''; };
  return (now: number, distance: number) => {
    const here = traveler.querySelector<HTMLImageElement>('.stYours > img');
    if (here !== pic) { pic = here; kind = null; }
    if (!pic) return;
    const dt = Math.min(Math.max(now - last, 0), .1);
    last = now;
    clock += dt;
    if (kind !== kindNow()) {
      /* something else is promoted (Yours.tsx has changed the picture): it begins again in its own look */
      kind = kindNow();
      still();
      look = OWN; turned = -9; cut = true; stood = 0;
    }
    const looks = SETS[kind].looks;
    if (distance >= .85 && !(on && look === OWN && clock - turned < SPIN)) {
      /* away from the turntable: its own look, at once (a turn back that is under way finishes first: the room's
         slide is shorter than the turn) */
      if (on) { still(); if (look !== OWN || !cut) pic.src = looks[OWN]; look = OWN; turned = -9; cut = true; stood = 0; on = false; }
      return;
    }
    if (distance) {
      /* leaving: it turns back into its own look on the way */
      /* (a take that has only just begun and has not changed the picture yet ends in the own look instead) */
      if (on && look !== OWN) { if (clock - turned > SPIN) turn(OWN); else if (!cut) look = OWN; }
    } else {
      on = true;
      stood += dt;
      const beat = stood < LEAD ? -1 : (stood - LEAD) % (2 * BEAT + HOLD);
      const want = beat < 0 ? OWN : beat < BEAT ? 0 : beat < 2 * BEAT ? 1 : OWN;
      if (want !== look && clock - turned > SPIN) turn(want);
    }
    const u = (clock - turned) / SPIN;
    if (u >= 1) { if (!cut) { pic.src = looks[look]; cut = true; } if (pic.style.transform) still(); return; }
    if (u >= .5 && !cut) { pic.src = looks[look]; cut = true; }
    /* edge on in the middle, a little larger and brighter as it goes round: on top of the traveller's own filter
       (site.css: .journey .traveler img), which a filter written here would otherwise replace */
    const wide = Math.max(.04, Math.abs(Math.cos(Math.PI * u))), pop = 1 + .1 * Math.sin(Math.PI * u);
    pic.style.transform = `scale(${(wide * pop).toFixed(3)},${pop.toFixed(3)})`;
    pic.style.filter = `saturate(1.15) brightness(${(1.06 * (1 + .55 * Math.sin(Math.PI * u) ** 2)).toFixed(3)})`;
  };
}
