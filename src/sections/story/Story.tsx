/* Screens 2 and 3 follow the local round table in place of the proof line, the brief and the team line-up.
     1 → 2  the table is done (in d: the camera is up, all eight are seen, the hits lie in the middle of the table, where
            the visitor's product lands two screens later); the reviewer hops off his seat and lands on the question
     2 → 3  he drops into his own place in the crew; the other seven pop up around him
     3      the wall of clips slows down, stops on one hit and says why it worked; the crew looks at it
     3 → 4  the eight leave the card and take their seats in the first room (.stGo): the same figures all the way
   In d there is no screen 2, and nobody hops alone. Its table ends with the crew round it and a wall of clips on it;
   when the page moves on, both go down to screen 3: the wall (.stSheet) becomes the wall the card studies, and each of
   the eight flies from the table to its place at the card (.stGo again).
   One bird makes the whole trip (.stBird); the table and the two screens only say where it stands. The scroll carries
   it, and if the visitor stops halfway it finishes the hop by itself. Frames: Figma 1632:936 and 1640:4078.
   Screens 4 (the rooms, with other words: rooms.ts, and Yours.tsx for the duck) and 5 (Flow.tsx) follow below.
   Styles: public/styles/story.css. */
import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { comparison, proofQuestion, studioTeam, templateLibrary } from '../../data/site';
import { files, M } from '../../media';
import { calm } from '../hero/clock';
import { knock, smooth, track } from '../hero/timeline';
import { HIGH, LEAN, runToks, tableNow, Toks, WIDE } from '../hero/toks';
import Decode, { BIRD, HIT, play, TIMES } from './Decode';
import { CREW_LINES, ROOM_WORDS } from './rooms';
import Holo from './Holo';
import TablePick, { WHO } from './TablePick';
import Yours from './Yours';
import KindSwitch, { KIND_SWITCH } from './KindSwitch';
import { useKindSet } from './kind';

/* the wall: which clips each column repeats. The hit is in the third, which runs behind the card (Decode.tsx). */
const WALL = [[5, 13, 10], [9, 12, 7], [10, HIT, 13], [11, 8, 3], [12, 5, 9]], HITCOL = 2, MOVING = [9, 11];
/* the part of the hit that is shown: a face too close, then the camera pulls back to a whole city */
const FACE = 4.65, CITY = 5.55, HOLD = TIMES[1], PULL = TIMES[2] - TIMES[1], REST = TIMES[3] - TIMES[2];
const { beats } = comparison.find(c => c.id === HIT)!;

/* 3 → 4: who leaves the card when (a share of the way; the two at its foot first, the one at the line last), and how
   much of whom the table's edge hides once seated (a share of the seat's box, measured on the page: the rim is curved,
   so no single figure is exact) */
const LEAVE: Record<number, number> = { 6: 0, 1: .03, 7: .07, 4: .11, 3: .15, 5: .18, 0: .22, 2: .26 }, FLIGHT = .74;
const RIM: Record<number, number> = { 6: .24, 7: .24, 0: .18, 5: .19 };
const GOERS = [2, 3, 6, 7, 0, 5, 1, 4];                       /* the two of the front row last: they land before the others */
/* 1 → 3, in d: who leaves the table when (the two in front of it first, the far middle last) */
const DROP: Record<number, number> = { 4: 0, 7: .03, 3: .07, 1: .1, 5: .14, 6: .17, 2: .2, 0: .23 }, FALL = .72;

const BACK_WORDS = /* @__PURE__ */ Object.fromEntries(/* @__PURE__ */ Object.entries(ROOM_WORDS).map(([a, b]) => [b, a]));
const oldLines = /* @__PURE__ */ studioTeam.map(m => m[4]);
/** Turns what the engine has written in the rooms into the story's words, or back. */
function speak(root: HTMLElement, words: Record<string, string>) {
  root.querySelectorAll('.roomhead h2, .subtitle, .tableLink, .firstTake span, .quote button').forEach(n => n.childNodes.forEach(c => {
    const to = c.nodeType === 3 && words[c.nodeValue!.trim()];
    if (to) c.nodeValue = c.nodeValue!.replace(c.nodeValue!.trim(), to);
  }));
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, f: number) => a + (b - a) * f;
const mod = (v: number, n: number) => ((v % n) + n) % n;
const views = (id: number) => {
  const n = templateLibrary.find(([t]) => t === id)?.[2];
  return n && (n / 1e6).toFixed(1) + 'M';
};

/** One hop, carried by the scroll: `to` is where the scroll has it (0–1), `k` where the bird is.
    It never hangs in the air: once the scroll rests, it goes on the way the page was going, and stays there until the
    scroll has caught up or turned back. */
class Hop {
  k = 0; landed = -9; private held: { end: number; at: number } | null = null;
  constructor(private fast = 4.5, private near = false) {}     /* the most it covers in a second; near: left alone, it goes to the nearer end */
  jump(to: number) { this.k = to > .5 ? 1 : 0; this.held = null; }
  run(to: number, way: number, idle: boolean, late: boolean, dt: number, t: number) {
    if (this.held && (this.held.end ? to >= 1 || to < this.held.at - .08 : to <= 0 || to > this.held.at + .08)) this.held = null;
    if (idle && !this.held && to > 0 && to < 1) this.held = { end: this.near ? +(to > .5) : way > 0 ? +(to > .06) : +(to > .94), at: to };
    const d = (this.held?.end ?? to) - this.k, was = this.k;
    /* it catches up fast but always arrives at speed, so that it lands instead of drifting in */
    this.k += Math.sign(d) * Math.min(Math.abs(d), (late ? 9 : clamp(Math.abs(d) * 12, 1.2, this.fast)) * dt);
    if (this.k === 1 && was < 1) this.landed = t;
  }
}

function useStory() {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = root.current!, journey = el.closest<HTMLElement>('.journey')!;
    const get = <T extends HTMLElement>(s: string) => el.querySelector<T>(s)!, all = <T extends HTMLElement>(s: string) => [...el.querySelectorAll<T>(s)];
    const hero = journey.querySelector<HTMLElement>('.hero')!, tour = journey.querySelector<HTMLElement>('#tour')!, intro = journey.querySelector<HTMLElement>('.crewPlay');
    const luck = get('.stLuck'), stand = get('.stStand'), line = get('.stLuck h2 span'), crew = get('.stCrew'), slot = get('.stHome'), bird = get('.stBird'), poses = all('.stBird img');
    const figs = all('.stFig, .stHome'), pin = get('.stPin'), wall = get('.stWall'), cols = all('.stCol'), bars = all('.dcSegs i'), pane = get('.dcWindow'), saying = get('.dcNow');
    const clips = all<HTMLVideoElement>('.stTile video[data-loop]'), hits = all<HTMLVideoElement>('.stTile video[data-hit]');
    const still = calm(), ac = new AbortController();
    /* the engine writes its own words into the rooms when it likes: each time they become the story's, before the page is painted */
    const reword = new MutationObserver(() => { if (here) speak(journey, ROOM_WORDS); });
    reword.observe(journey, { childList: true, characterData: true, subtree: true });
    ac.signal.addEventListener('abort', () => reword.disconnect());
    // In the train preview the engine can switch rooms after this frame's story
    // callback. Apply the copy before paint so the old headings never flash.
    if (tour.querySelector('.trainCabin')) {
      const captions = new MutationObserver(() => { if (el.offsetHeight) speak(tour, ROOM_WORDS); });
      tour.querySelectorAll('.roomhead h2, .subtitle').forEach(n => captions.observe(n, { childList: true }));
      ac.signal.addEventListener('abort', () => captions.disconnect());
    }

    let id = 0, last = performance.now(), t = 0, first = true, scrolled = -1, rested = 0, way = 1, seat: HTMLElement | null = null, pose = -1;
    const one = new Hop(), two = new Hop();

    /* 3 → 4: one traveller each. The figure at the card and the one in the seat only say where it starts and lands;
       both are hidden while it is on its way. The engine never writes a seat's own visibility. */
    const card = get('.stCard'), room = tour.querySelector<HTMLElement>('.room.r0'), go = new Hop(1.9);
    const goers = all('.stGo').flatMap(n => {
      const who = +n.dataset.go!, li = el.querySelector<HTMLElement>(`.dcCrew li[data-crew="${who}"]`), seat = tour.querySelector<HTMLElement>(`.r0 .member[data-who="${who}"]`);
      if (!li || !seat) return [];
      const at = li.dataset.at;                                /* three of them stand behind the card and look out over an edge */
      return [{ n, who, li, seat, fig: li.querySelector<HTMLElement>('span')!, mover: n.firstElementChild as HTMLElement, pics: [...n.querySelectorAll('img')], k: 0, landed: -9, free: .2, face: -1, behind: at === 'top' ? 1 : at === 'left' ? 2 : at === 'right' ? 3 : 0,
        /* 1 → 3: its figure at the table, how far it is, and whether it has arrived at the card */
        desk: null as HTMLImageElement | null, k0: 0, landed0: -9, face0: -1, air0: false, in0: false, here: true }];
    });
    let firstGo = true, firstFall = true;
    const settle = () => goers.forEach(g => { g.k = 0; g.face = -1; g.fig.style.visibility = g.here ? '' : 'hidden'; g.seat.style.visibility = ''; g.n.style.visibility = 'hidden'; g.li.classList.remove('away'); });
    /* 1 → 3: the wall that goes down with them. It is the table's own wall once more (hero/toks.tsx), drawn here so that it can leave the table */
    const sheet = get('.stSheet'), lanes = get('.stSheet .rtToks'), words = get('.stWords'), pour = runToks(lanes), colsBox = get('.stCols'), fall = new Hop(1.9, true);
    const land0 = () => {
      goers.forEach(g => { g.k0 = 0; g.face0 = -1; g.air0 = g.in0 = false; g.here = true; if (g.desk) { g.desk.style.opacity = ''; g.desk.dataset.gone = ''; } });
      sheet.style.visibility = 'hidden'; colsBox.style.opacity = words.style.opacity = '';
      if (tableNow.posts) tableNow.posts.style.opacity = '';
    };

    /* the wall */
    const speed = [80, -104, 126, -90, 104];
    const run = cols.map((_, i) => ({ y: 300 + i * 190, v: speed[i], from: 0, to: 0, v0: 0 }));
    let pitch = 1, tall = 1, wallH = 1, mid = 1, beat = -1, stop = -1, wait = 0, hit: HTMLVideoElement | null = null, look = 0, here = false, hushed = false;
    const measure = () => {
      const [a, b] = cols[0].children as unknown as HTMLElement[];
      tall = a.offsetHeight; pitch = b.offsetTop - a.offsetTop || 1; wallH = wall.offsetHeight;
      const w = pane.getBoundingClientRect(); mid = w.top + w.height / 2 - wall.getBoundingClientRect().top;   /* where the card's window is */
      const c = run[HITCOL];
      if (stop >= 0) { c.y = c.from = c.to = rest(); draw(); }   /* it has stopped on the hit: it stays there at any size */
    };
    const lap = () => pitch * WALL[0].length;
    const rest = () => WALL[HITCOL].indexOf(HIT) * pitch + tall / 2 - mid;
    const draw = () => cols.forEach((c, i) => { c.style.transform = `translate3d(0,${-mod(run[i].y, lap())}px,0)`; });
    const ro = new ResizeObserver(measure);
    ro.observe(wall);

    hits.forEach(v => v.addEventListener('loadedmetadata', () => { if (v !== hit) v.currentTime = FACE; }, { signal: ac.signal }));

    const focus = () => {
      stop = t;
      run.forEach((c, i) => {
        c.from = c.y; c.v0 = c.v;
        if (i !== HITCOL) { c.to = c.y + Math.sign(c.v) * lap() * .55; return; }
        c.to = rest() + Math.ceil((c.y + lap() * .12 - rest()) / lap()) * lap();
        if (still) c.y = c.to;
      });
      /* the copy of the hit that will stand in the middle */
      hit = hits[Math.min(hits.length - 1, Math.floor((mod(rest(), lap()) + mid) / lap()))];
      hits.forEach(v => v.closest('.stTile')!.classList.add('hit'));   /* all its copies: the column wraps on the way */
      wall.classList.add('on');
      setTimeout(() => { if (stop >= 0 && !ac.signal.aborted) wall.dispatchEvent(new CustomEvent('hit', { detail: true })); }, still ? 0 : LONG * 700);
    };
    const release = () => {
      stop = -1; wait = 0; look = 0;
      hit?.pause(); hits.forEach(v => { if (v.readyState) v.currentTime = FACE; v.closest('.stTile')!.classList.remove('hit'); });
      hit = null; beat = -1; play.hold = play.beat = play.seek = null; wall.classList.remove('on'); wall.dispatchEvent(new CustomEvent('hit', { detail: false }));
      bars.forEach(b => { b.style.transform = 'scaleX(0)'; });
      figs.forEach(f => f.classList.remove('look'));
    };
    const LONG = .55;                                          /* seconds the wall takes to stop */
    const turnWall = (dt: number) => {
      const s = stop < 0 ? -1 : t - stop;
      run.forEach((c, i) => {
        if (s < 0) { if (!still) { c.v = speed[i]; c.y += c.v * dt; } return; }
        /* the whole wall searches: every column leaves at the speed it had, runs on, and comes to rest, one of them on the hit */
        const f = clamp(s / LONG);
        c.y = still ? c.to : c.from + (c.to - c.from) * f * f * (3 - 2 * f) + c.v0 * LONG * f * (1 - f) ** 2;
      });
      draw();
      if (s < 0 || !hit) return;
      /* the hit plays its one move over and over, and the three words keep time with it. Whoever takes hold of the card
         (Decode.tsx) says where it is instead: under the pointer, on the beat that was asked for, or a beat a page */
      if (play.seek != null) { stop = t - LONG - play.seek; play.seek = null; }
      if (play.since < 0) play.since = t;
      const on = t - stop > LONG || still, span = (i: number) => TIMES[i + 1] - TIMES[i], led = play.hold != null || play.beat != null;
      let u = still ? HOLD + PULL : mod(t - stop - LONG, TIMES[3]), n = -1, fill = -1;
      if (play.hold != null) u = play.hold;
      else if (play.beat != null) { n = play.beat; u = TIMES[n] + Math.min(span(n), still ? 9 : t - play.since); }
      else if (play.dwell && !still) { const v = mod(t - stop - LONG, 3 * play.dwell); n = Math.floor(v / play.dwell); fill = v / play.dwell - n; u = TIMES[n] + Math.min(span(n), v - n * play.dwell); }
      if (n < 0) n = u < TIMES[1] ? 0 : u < TIMES[2] ? 1 : 2;
      if (!on) { u = 0; n = 0; }
      play.u = u; play.n = n;
      const want = FACE + (CITY - FACE) * clamp((u - HOLD) / PULL), runs = !still && on && play.hold == null && u > HOLD && u < HOLD + PULL;
      if (hit.readyState) {
        if (runs) {                                            /* the pull back: the clip plays it itself */
          if (Math.abs(hit.currentTime - want) > .2 && !hit.seeking) hit.currentTime = want;
          hit.playbackRate = (CITY - FACE) / PULL; if (hit.paused) hit.play().catch(() => {});
        } else {
          if (!hit.paused) hit.pause();
          if (Math.abs(hit.currentTime - want) > (still || led ? .04 : .12) && !hit.seeking) hit.currentTime = want;
        }
      }
      bars.forEach((b, i) => { b.style.transform = `scaleX(${!on ? 0 : still && !led ? 1 : fill >= 0 ? (i < n ? 1 : i === n ? fill : 0) : clamp((u - TIMES[i]) / span(i))})`; });
      const all3 = still && !led && !play.dwell;               /* nothing moves: the whole breakdown is lit */
      all('[data-page=breakdown] .dcRow').forEach((r, i) => r.classList.toggle('now', on && (all3 || i === n)));   /* the page comes and goes: looked up each time */
      if (n !== beat) { beat = n; saying.textContent = `${n + 1}/${beats.length} · ${beats[n]}`; wall.style.setProperty('--line', String(n)); }
      if (s > LONG * .45 && !look) { look = 1; figs.forEach(f => f.classList.add('look')); }
    };

    const face = (n: number) => {
      if (n === pose) return;
      if (pose >= 0 && !still) bird.firstElementChild!.animate([{ transform: 'scaleX(.72)' }, { transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.23,1,.32,1)' });
      pose = n;
      poses.forEach((p, i) => { p.style.opacity = i === n ? '1' : '0'; });
    };

    const frame = (now: number) => {
      id = requestAnimationFrame(frame);
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      const shown = el.offsetHeight > 0;
      if (!shown) {                                            /* another version is on: leave nothing behind */
        if (here) { here = false; first = firstGo = firstFall = true; land0(); settle(); seat && (seat.style.opacity = ''); seat = null; journey.classList.remove('stServed'); crew.classList.remove('in'); release(); speak(journey, BACK_WORDS); studioTeam.forEach((m, i) => { m[4] = oldLines[i]; }); if (hushed) { hushed = false; if (intro?.title === 'Play introductions') intro.click(); } }
        return;
      }
      if (!here) { here = true; measure(); speak(journey, ROOM_WORDS); studioTeam.forEach(m => { m[4] = CREW_LINES[m[0]] ?? m[4]; }); }
      t += dt;
      /* start: where the page moves on from the table. d holds the table still until the camera is up */
      const y = scrollY, h = innerHeight, start = Math.max(0, hero.offsetHeight - h), box = el.getBoundingClientRect();
      if (Math.abs(y - scrolled) > .5) { rested = 0; way = Math.sign(y - scrolled); } else rested += dt;
      scrolled = y;

      /* the old line-up is out of sight here, and must not introduce itself and scroll the page on */
      if (intro?.title === 'Pause introductions') { intro.click(); hushed = true; }
      journey.classList.toggle('stServed', tour.getBoundingClientRect().top < h * .04);
      if (box.bottom < -h) { if (!firstGo) { firstGo = true; settle(); } return; }   /* far below: nobody is left in the air, or out of a seat */

      /* where the scroll has each hop */
      const from1 = start + h * .05, end1 = el.offsetTop + luck.offsetTop - h * .24;
      /* he lands where he can be seen: in a low window the screen has to come further up first */
      const from2 = el.offsetTop + luck.offsetTop + h * .1, top3 = el.offsetTop + crew.offsetTop;
      const end2 = Math.min(top3 + h * .4, Math.max(top3 - h * .22, top3 + slot.getBoundingClientRect().bottom - pin.getBoundingClientRect().top - h * .96));
      /* d has no question screen (its table turns into the system map, and the crew leaves there): nobody hops, and
         all eight come up together on the next screen */
      const hops = luck.offsetHeight > 0;
      crew.classList.toggle('whole', !hops);
      const to1 = hops ? clamp((y - from1) / (end1 - from1)) : 0, to2 = hops ? clamp((y - from2) / (end2 - from2)) : 0;
      if (first || still || !hops) { one.jump(to1); two.jump(to2); first = !hops; }
      else {                                                   /* one after the other, both ways: he never skips from one path to the other */
        const idle = rested > .5;
        one.run(two.k > 0 ? 1 : to1, way, idle, to2 > 0, dt, t);
        two.run(one.k < 1 ? 0 : to2, way, idle, to1 < 1, dt, t);
      }

      if (!seat?.isConnected) seat = journey.querySelector<HTMLElement>(`.rtPiece[data-who="${BIRD}"] .rtFig`);
      const away = one.k > 0;
      if (seat) { seat.style.opacity = away ? '0' : ''; seat.dataset.gone = one.k > .12 ? '1' : ''; }   /* his introduction stays until he is off his seat */
      /* once he has settled he is one of the crew, standing in its screen like the others */
      const home = two.k === 1 && (still || t - two.landed > .5);
      slot.classList.toggle('here', home);
      bird.style.visibility = away && !home ? 'visible' : 'hidden';

      if (away && !home && box.bottom > -h * .2) {
        const spot = (n: Element) => { const r = n.getBoundingClientRect(); return { x: r.left + r.width / 2 - box.left, y: r.bottom - box.top, h: r.height }; };
        const s = two.k > 0, k = s ? two.k : one.k, u = innerWidth / 1440;
        const a = s ? spot(stand) : seat ? spot(seat) : spot(stand), b = s ? spot(slot) : spot(stand);
        const air = Math.sin(Math.PI * k), high = (s ? 120 : 150) * Math.max(.62, Math.min(1.2, u));
        /* it draws itself together before it goes up, and gives when it lands */
        const at = s ? two : one, give = knock(t, at.landed, .2, 21, 6.5), gather = track(k, [0, 0], [.05, -.1], [.14, .08], [.6, .05], [1, 0]);
        const px = mix(a.x, b.x, smooth(k)), size = mix(a.h, b.h, smooth(k));
        /* up first, clear of the table or the words, and only then down; `page` is what the scroll takes away meanwhile */
        const page = s ? end2 - from2 : end1 - from1;
        const py = a.y + page * k + (b.y - a.y - page) * k ** 2.2 - high * Math.sin(Math.PI * k ** .7);
        const breathe = still ? 0 : Math.sin(t * 2.1) * .009, stretch = gather - give + breathe;
        const turn = air * (s ? -11 : -13) * Math.cos(Math.PI * k * .8) + (still ? 0 : Math.sin(t * 19) * 1.6 * air);
        bird.style.transform = `translate3d(${px}px,${py}px,0) rotate(${turn}deg) scale(${size / 200 * (1 - stretch * .6)},${size / 200 * (1 + stretch)})`;
        /* it sat behind the rim: what was hidden there stays hidden until it has risen past it */
        const sunk = s || k > .2 ? 0 : clamp(18 * a.h / 170 - (a.y - py), 0, a.h * .3);
        (bird.firstElementChild as HTMLElement).style.clipPath = sunk > .5 ? `inset(-20% -20% ${sunk / size * 200}px -20%)` : '';
        face(s ? (k < .12 ? 2 : 0) : k < .3 ? 1 : k < .62 ? 0 : 2);
        line.style.transform = s ? `translateY(${track(k, [0, 0], [.05, 5], [.2, 0]).toFixed(2)}px)` : `translateY(${Math.max(-3, give * 45).toFixed(2)}px)`;
      }

      /* 1 → 3, in d. From where the table lets go to where this screen is up, the table and the card stand still on the
         page. What was on the table goes down: its wall of clips becomes the wall the card studies, and each of the
         eight flies from its seat to its place at the card */
      const drops = !hops && goers.length > 0;
      if (!drops) { if (!firstFall) { firstFall = true; land0(); } }
      else {
        const top3 = el.offsetTop + crew.offsetTop, from0 = start + h * .06, end0 = top3 - h * .1;
        const to0 = clamp((y - from0) / (end0 - from0)), late = y > top3 + h * .25;
        if (firstFall || still || (late && fall.k === 0)) { fall.jump(to0); firstFall = false; } else fall.run(to0, way, rested > .5, late, dt, t);
        const on = fall.k > 0, tb = tableNow, was0 = goers.map(g => g.k0);
        goers.forEach(g => {
          if (!g.desk?.isConnected) g.desk = journey.querySelector<HTMLImageElement>(`.rtPiece[data-who="${g.who}"] .rtFig`);
          const was = g.k0; g.k0 = clamp((fall.k - DROP[g.who]) / FALL); if (g.k0 === 1 && was < 1) g.landed0 = t;
          g.here = !g.desk || (g.k0 === 1 && (still || late || t - g.landed0 > .28));
          g.air0 = on && !g.here;
          if (g.desk) { g.desk.style.opacity = on ? '0' : ''; g.desk.dataset.gone = on ? '1' : ''; }   /* the table takes its plate and its shadow away (Roundtable.tsx) */
        });
        /* measure first, then move */
        const fliers = goers.filter(g => g.air0);
        const spots = fliers.map(g => {
          const a = g.desk!.getBoundingClientRect(), r = g.li.getBoundingClientRect();
          return [a.left + a.width / 2 - box.left, a.bottom - box.top, a.height, r.left + g.fig.offsetLeft - box.left, r.top + g.fig.offsetTop + g.fig.offsetHeight - box.top, g.fig.offsetHeight, +g.desk!.parentElement!.style.zIndex < 50 ? 1 : 0];
        });
        const cr = fliers.some(g => g.behind) ? card.getBoundingClientRect() : null, lean = fliers.map(g => parseFloat(getComputedStyle(g.fig).rotate) || 0);
        const page = (end0 - from0) * FALL;
        goers.forEach((g, n) => {
          const i = fliers.indexOf(g);
          if (g.k === 0) g.fig.style.visibility = g.here ? '' : 'hidden';
          if (i < 0) { if (g.face0 >= 0) { g.face0 = -1; g.in0 = false; g.n.style.visibility = 'hidden'; g.n.style.clipPath = 'none'; } return; }
          const [ax, ay, ah, bx, by, bh, sunk] = spots[i], k = g.k0, e = smooth(k), air = Math.sin(Math.PI * k);
          if (g.face0 < 0) { g.pics[0].src = g.desk!.src; g.pics[1].src = g.fig.querySelector<HTMLImageElement>('img')!.src; }   /* it leaves as it sits there, and lands as it stands at the card */
          const face = k > .5 ? 1 : 0;
          if (face !== g.face0) {
            if (g.face0 >= 0 && !still) g.mover.firstElementChild!.animate([{ transform: 'scaleX(.72)' }, { transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.23,1,.32,1)' });
            g.face0 = face; g.face = -1;
            g.pics.forEach((p, j) => { p.style.opacity = j === face ? '1' : '0'; });
          }
          g.n.style.visibility = 'visible';
          /* up first, clear of the table, and only then down. Whoever stands behind the card goes past its edge, and comes in from outside */
          const out = g.behind ? bh * (g.behind === 1 ? .7 : 1.4) * Math.sin(Math.PI * clamp((k - .4) / .6)) : 0;
          const high = Math.min(h * .16, 150) * (.75 + ((g.who * 5) % 8) / 16), size = mix(ah, bh, e);
          const px = mix(ax, bx, e) + (g.behind === 2 ? -out : g.behind === 3 ? out : 0);
          const py = ay + page * k + (by - ay - page) * k ** 2.2 - high * Math.sin(Math.PI * k ** .7) - (g.behind === 1 ? out : 0);
          const give = knock(t, g.landed0, .2, 21, 6.5), gather = track(k, [0, 0], [.05, -.1], [.14, .08], [.6, .05], [1, 0]), stretch = gather - give;
          const turn = lean[i] * smooth(clamp((k - .7) / .3)) + air * Math.cos(Math.PI * k * .8) * (bx > ax ? 9 : -9);
          g.mover.style.transform = `translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0) rotate(${turn.toFixed(2)}deg) scale(${(size / 200 * (1 - stretch * .6)).toFixed(4)},${(size / 200 * (1 + stretch)).toFixed(4)})`;
          /* what hides it: at first the table's rim, if it sat behind it; in the end the card, once it has come round its edge */
          let clip = 'none';
          const rim = 18 * ah / 170;
          if (sunk && k <= .2 && ay - py < rim) clip = `polygon(-9999px -9999px,99999px -9999px,99999px ${(ay - rim).toFixed(1)}px,-9999px ${(ay - rim).toFixed(1)}px)`;
          else if (g.behind && cr) {
            const l = cr.left - box.left, r = cr.right - box.left, top = cr.top - box.top, foot = cr.bottom - box.top;
            if (px + size * .5 < l || px - size * .5 > r || py < top || py - size > foot) g.in0 = k > .45 && k >= was0[n];   /* clear of the card: from here it goes behind it, or has come out */
            if (g.in0) clip = `polygon(evenodd,-9999px -9999px,99999px -9999px,99999px 99999px,-9999px 99999px,-9999px -9999px,${l}px ${top}px,${l}px ${foot}px,${r}px ${foot}px,${r}px ${top}px,${l}px ${top}px)`;
          }
          g.n.style.clipPath = clip;
        });

        /* the wall. The sheet takes it over from the table as it lies there, grows until its posts are as large as this
           screen's clips, and gives way to them */
        const sk = still ? 0 : fall.k, live = sk > 0 && sk < 1 && !!tb.stage?.isConnected;
        if (tb.posts) tb.posts.style.opacity = sk > 0 && !still ? '0' : '';
        sheet.style.visibility = live ? 'visible' : 'hidden';
        colsBox.style.opacity = still ? '' : String(smooth(clamp((sk - .68) / .32)));
        const cut = getComputedStyle(colsBox).clipPath !== 'none';   /* a wide window: the wall is only seen from the card's left edge on */
        words.style.opacity = cut || still ? '' : String(smooth(clamp((sk - .5) / .3)));   /* where the words stand over the wall, they wait until it has gone by */
        if (live) {
          const e = smooth(clamp(sk / .84)), sr = tb.stage!.getBoundingClientRect(), wr = wall.getBoundingClientRect(), col = cols[HITCOL].getBoundingClientRect();
          const cx0 = sr.left + tb.cx - box.left, cy0 = sr.top + tb.cy - box.top, a0 = tb.rx * tb.open, b0 = tb.ry * tb.open, w0 = WIDE * tb.ry / HIGH;
          const l1 = (cut ? card.getBoundingClientRect().left : wr.left) - box.left, r1 = (cut ? innerWidth : wr.right) - box.left, t1 = wr.top - box.top, b1 = wr.bottom - box.top;
          const w = w0 * (col.width / w0) ** e, cx = mix(cx0, col.left + col.width / 2 - box.left, e), cy = mix(cy0, (t1 + b1) / 2, e);
          pour(tb.run, 1, cx, cy, 1, HIGH * w / WIDE, (lanes.firstElementChild as HTMLElement).offsetWidth / (WIDE * 2), LEAN * (1 - smooth(clamp(sk / .5))));   /* it lies back as on the table, and stands up as it leaves */
          /* its left edge is in place early: the words of this screen come up beside it, not over it */
          const l = mix(cx0 - a0, l1, smooth(clamp(sk / .46))), r = mix(cx0 + a0, r1, e), tp = mix(cy0 - b0, t1, e), bt = mix(cy0 + b0, b1, e), round = Math.min(24, col.width * .06);
          lanes.style.clipPath = `inset(${tp.toFixed(1)}px ${(box.width - r).toFixed(1)}px ${(box.height - bt).toFixed(1)}px ${l.toFixed(1)}px round ${mix(a0, round, e).toFixed(1)}px / ${mix(b0, round, e).toFixed(1)}px)`;
        }
      }

      /* 3 → 4. From where the card's screen lets go to where the room is up, the card and the seats stand still on
         the page, and the scroll carries each of the eight from one to the other */
      const roomTop = y + tour.getBoundingClientRect().top;
      const from3 = Math.max(el.offsetTop + crew.offsetTop + crew.offsetHeight - pin.offsetHeight, roomTop - h) + h * .08, end3 = roomTop - h * .14;
      const served = !!room && room.style.visibility !== 'hidden' && Math.abs(room.getBoundingClientRect().left) < innerWidth * .5;   /* the first room is the one that is on */
      if (!goers.length || !served) { if (!firstGo) { firstGo = true; settle(); } }
      else {
        /* nobody leaves the card before all have arrived at it: from the table, or, in c and f, the one who hops there alone */
        const to3 = (drops && fall.k < 1) || (hops && away && !home) ? 0 : clamp((y - from3) / (end3 - from3)), late = y > roomTop - 2;
        if (firstGo || still) { go.jump(to3); firstGo = false; } else go.run(to3, way, rested > .5, late, dt, t);
        goers.forEach(g => { const was = g.k; g.k = clamp((go.k - LEAVE[g.who]) / FLIGHT); if (g.k === 1 && was < 1) g.landed = t; });
        const flying = goers.filter(g => g.k > 0 && !(g.k === 1 && (still || late || t - g.landed > .28)));
        /* measure first, then move */
        const spots = flying.map(g => {
          const r = g.li.getBoundingClientRect(), s = g.seat.getBoundingClientRect(), pic = g.pics[1];
          /* a seat is a square box with the picture standing in it: one that is wider than tall is lower than the box */
          const tall = pic.naturalWidth ? Math.min(1, pic.naturalHeight / pic.naturalWidth) : 1;
          return [r.left + g.fig.offsetLeft - box.left, r.top + g.fig.offsetTop + g.fig.offsetHeight - box.top, g.fig.offsetHeight, s.left + s.width / 2 - box.left, s.bottom - box.top, s.height * tall, s.height];
        });
        const cr = flying.some(g => g.behind) ? card.getBoundingClientRect() : null, lean = flying.map(g => parseFloat(getComputedStyle(g.fig).rotate) || 0);
        goers.forEach(g => {
          const i = flying.indexOf(g), away = g.k > 0;
          if (g.air0) return;                                  /* still on its way down from the table */
          g.fig.style.visibility = away || !g.here ? 'hidden' : '';
          g.li.classList.toggle('away', away);
          g.seat.style.visibility = away && i < 0 ? '' : 'hidden';
          g.n.style.visibility = i < 0 ? 'hidden' : 'visible';
          if (i < 0) { if (!away) g.face = -1; return; }
          const [ax, ay, ah, bx, by, bh, seatH] = spots[i], k = g.k, e = smooth(k), air = Math.sin(Math.PI * k);
          if (g.face < 0) {                                    /* it leaves as it stands there, and lands as it sits */
            g.pics[0].src = (g.fig.querySelector<HTMLImageElement>(g.fig.classList.contains('look') ? '.side' : 'img'))!.src;
            g.pics[1].src = files['a' + g.who + (g.seat.dataset.dir ?? 0)];
          }
          const face = k > .5 ? 1 : 0;
          if (face !== g.face) {
            if (g.face >= 0 && !still) g.mover.firstElementChild!.animate([{ transform: 'scaleX(.72)' }, { transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.23,1,.32,1)' });
            g.face = face;
            g.pics.forEach((p, j) => { p.style.opacity = j === face ? '1' : '0'; });
          }
          /* out from behind the card first; then up, and only then down. `page` is what the scroll takes away meanwhile */
          const out = g.behind ? ah * .6 * Math.sin(Math.PI * clamp(k / .5)) : 0, page = (end3 - from3) * FLIGHT;
          const high = Math.min(h * .13, 130) * (.75 + ((g.who * 5) % 8) / 16), size = mix(ah, bh, e);
          const px = mix(ax, bx, e) + (g.behind === 2 ? -out : g.behind === 3 ? out : 0);
          const py = ay + page * k + (by - ay - page) * k * k - high * Math.sin(Math.PI * k ** .7) - (g.behind === 1 ? out * .5 : 0);
          const give = knock(t, g.landed, .2, 21, 6.5), gather = track(k, [0, 0], [.05, -.1], [.14, .08], [.6, .05], [1, 0]), stretch = gather - give;
          const turn = lean[i] * (1 - smooth(clamp(k / .3))) + air * Math.cos(Math.PI * k * .8) * (bx > ax ? 9 : -9);
          g.mover.style.transform = `translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0) rotate(${turn.toFixed(2)}deg) scale(${(size / 200 * (1 - stretch * .6)).toFixed(4)},${(size / 200 * (1 + stretch)).toFixed(4)})`;
          /* what hides it: the card, until it is clear of it for the first time; in the end the table's edge */
          let clip = 'none';
          if (g.behind && cr && k < g.free) {
            const l = cr.left - box.left, r = cr.right - box.left, top = cr.top - box.top, foot = cr.bottom - box.top;
            if (px + size * .5 < l || px - size * .5 > r || py < top || py - size > foot || k >= .5) g.free = Math.min(g.free, k);
            else clip = `polygon(evenodd,-9999px -9999px,99999px -9999px,99999px 99999px,-9999px 99999px,-9999px -9999px,${l}px ${top}px,${l}px ${foot}px,${r}px ${foot}px,${r}px ${top}px,${l}px ${top}px)`;
          } else if (RIM[g.who] && k > .5) clip = `polygon(-9999px -9999px,99999px -9999px,99999px ${(by - RIM[g.who] * seatH).toFixed(1)}px,-9999px ${(by - RIM[g.who] * seatH).toFixed(1)}px)`;
          g.n.style.clipPath = clip;
        });
      }

      /* the others come up when he is in his place, or when the screen is half up, whichever is first: the wall does
         not wait for him, it finds its hit at once */
      const c = crew.getBoundingClientRect(), inPlace = crew.classList.contains('in');
      /* d: the wall has come down from the table first */
      if (inPlace ? (hops ? two.k < .8 && c.top > h * .62 : fall.k < .9) : hops ? two.k > .97 || c.top < h * .5 : fall.k === 1) { crew.classList.toggle('in', !inPlace); if (inPlace) release(); }
      if (c.top > h || c.bottom < 0) { clips.forEach(v => v.paused || v.pause()); if (hit && !hit.paused) hit.pause(); return; }
      if (crew.classList.contains('in') && stop < 0 && (wait += dt) > (still ? 0 : .06)) focus();
      turnWall(dt);
      clips.forEach(v => {
        const r = v.getBoundingClientRect(), on = !still && stop < 0 && r.bottom > 0 && r.top < h;
        if (on === v.paused) on ? v.play().catch(() => {}) : v.pause();
      });
    };

    /* whatever leads to the three screens this one stands in for ("how it works", #team in the address, the canvas's
       way back) arrives here instead */
    const flow = journey.querySelector<HTMLElement>('.stFlow')!;
    const old = [['proof', luck], ['brief', luck], ['team', crew], ['premiere', flow], ['canvas', flow]] as const;
    const goTo = Element.prototype.scrollIntoView, there = (to: HTMLElement) => (to.offsetHeight ? to : crew);   /* no question screen: on to the crew */
    old.forEach(([key, to]) => { const n = document.getElementById(key); if (n) n.scrollIntoView = o => goTo.call(el.offsetHeight ? there(to) : n, o); });
    document.addEventListener('click', e => {
      const a = (e.target as Element).closest?.('a[href^="#"]'), to = old.find(([key]) => a?.getAttribute('href') === '#' + key)?.[1];
      if (!to || !el.offsetHeight || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      there(to).scrollIntoView({ behavior: still ? 'instant' : 'smooth' });
    }, { capture: true, signal: ac.signal });
    id = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(id); ac.abort(); ro.disconnect();
      old.forEach(([key]) => { delete (document.getElementById(key) as Partial<HTMLElement> | null)?.scrollIntoView; });
      if (seat) seat.style.opacity = '';
      land0(); settle();
      journey.classList.remove('stServed');
    };
  }, []);
  return root;
}

function Tile({ id }: { id: number }) {
  const count = views(id), clip = id === HIT || MOVING.includes(id);
  return (
    <div className="stTile">
      {clip
        ? <video src={files['clip' + id]} poster={files[id === HIT ? 'source2_4' : 'cover' + id]} muted loop={id !== HIT} playsInline preload={id === HIT ? 'auto' : 'none'} {...(id === HIT ? { 'data-hit': '' } : { 'data-loop': '' })} />
        : <img src={files['cover' + id]} alt="" draggable={false} />}
      {count && <span className="stViews"><img src={M + 'round-play.svg'} alt="" />{count} views</span>}
    </div>
  );
}

/** What is promoted, for the styles that paint it (--thing, story.css: the edit room's strip where no cut is played). */
function Thing() {
  const { obj } = useKindSet();
  useLayoutEffect(() => { document.querySelector<HTMLElement>('.journey')!.style.setProperty('--thing', `url(${obj})`); }, [obj]);
  return null;
}

export default function Story() {
  const root = useStory();
  const [spots, setSpots] = useState<Element[]>([]);          /* where the visitor's thing stands: on the table, and on the edit screen */
  useLayoutEffect(() => setSpots(['.traveler', '#tour .display', '.r0 .tableLink'].map(s => document.querySelector(s)!)), []);
  return (
    <div className="story" ref={root}>
      <section className="stLuck" aria-label={proofQuestion.join(' ')}>
        <i className="stStand" />
        <h2><span>{proofQuestion[0]}</span> <span>{proofQuestion[1]}</span></h2>
      </section>
      <section className="stCrew" aria-labelledby="stCrewTitle">
        <div className="stPin">
          <div className="stWords">
            <h2 id="stCrewTitle">Every hit has a structure.</h2>
            <p>Meet the crew that knows why.</p>
          </div>
          <div className="stWall">
            <div className="stCols" aria-hidden="true">
              {WALL.map((ids, i) => (
                <div className="stCol" key={i}>{[0, 1, 2].flatMap(n => ids.map(id => <Tile key={n + '-' + id} id={id} />))}</div>
              ))}
            </div>
            <Decode views={views(HIT) || ''} />
          </div>
        </div>
      </section>
      <div className="stSheet" aria-hidden="true"><Toks /></div>
      {GOERS.map(who => <div className="stGo" key={who} data-go={who} aria-hidden="true"><i><span><img alt="" /><img alt="" /></span></i></div>)}
      <div className="stBird" aria-hidden="true"><span>{[0, 1, 2].map(d => <img key={d} src={files['a' + BIRD + d]} alt="" />)}</span></div>
      {/* what is promoted: on the table (the crew's question and the three to choose from, TablePick.tsx; or one
          pane), and through the rooms. The switch over the room only by the address (?switch=1) */}
      {spots.map((n, i) => i > 1 && WHO === 'panes' ? null : createPortal(i > 1 ? <Holo /> : <Yours film={i === 1} />, n, String(i)))}
      {WHO !== 'off' && <TablePick panes={WHO === 'panes'} />}
      {KIND_SWITCH && <KindSwitch />}
      <Thing />
    </div>
  );
}
