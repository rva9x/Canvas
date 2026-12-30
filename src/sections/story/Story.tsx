/* From the round table to the breakdown card, and from there into the first room.
     table → card   what is on the table goes down with the page: its wall of clips (hero/toks.tsx) becomes the wall the card
                    studies, and each of the eight flies from their seat to their place at the card
     the card       the wall slows down, stops on one hit, and the card says why it worked; the crew looks at it (Decode.tsx)
     card → room    the eight leave the card and take their seats in the first room
   .stGo are the travellers, one for each of the eight, the same on both ways: the table, the card and the room only say where
   they start and land. The scroll carries them, and if the visitor stops halfway they finish the way by themselves. Where
   somebody is, and what hides them there, depends on nothing but how far they are, so that a way back is the way there.
   Every frame first asks where things are and only then moves them: asked in between, the browser lays the page out anew.
   What is promoted (TablePick, Yours, KindDock) hangs in here as well. Styles: public/styles/story.css. */
import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { studioTeam } from '../../data/site';
import { lies, pageY } from '../../engine/page';
import { files } from '../../media';
import { calm } from '../hero/clock';
import { knock, smooth, track } from '../hero/timeline';
import { HIGH, LEAN, tableNow, tile, WIDE } from '../hero/toks';
import { CASES, LONG as WHOLE, sceneAt, start as sceneStart } from './cases';
import Decode, { play, type Live } from './Decode';
import KindDock from './KindDock';
import { CREW_LINES, ROOM_WORDS } from './rooms';
import TablePick from './TablePick';
import { travelling } from './travel';
import Yours from './Yours';

/* the wall: which clips each column repeats, of those on the table. The hit (the first clip the card takes apart, cases.ts)
   is in the third, which runs behind the card (Decode.tsx). */
const HIT = 'hit', HITCOL = 2;
const WALL = [['skincare-gen-03', 'fitness-gen-04', 'pets-gen-08'], ['pets-gen-09', 'skincare-gen-05', 'fitness-gen-09'], ['fitness-gen-02', HIT, 'skincare-gen-09'],
  ['skincare-gen-01', 'fitness-gen-06', 'pets-gen-04'], ['pets-gen-02', 'fitness-gen-10', 'skincare-ref-02']];
const STAMP = .8;                                              /* seconds "decoded" stays on a clip before the next one comes */

/* table → card: who leaves when (a share of the way; the two in front of the table first, the far middle last) */
const DROP: Record<number, number> = { 4: 0, 7: .03, 3: .07, 1: .1, 5: .14, 6: .17, 2: .2, 0: .23 }, FALL = .72;
/* card → room: who leaves when (the two at the card's foot first, the one at the line last), and how much of whom the
   table's edge hides once seated (a share of the seat's box, measured on the page: the rim is curved, so no single figure is exact) */
const LEAVE: Record<number, number> = { 6: 0, 1: .03, 7: .07, 4: .11, 3: .15, 5: .18, 0: .22, 2: .26 }, FLIGHT = .74;
const RIM: Record<number, number> = { 6: .24, 7: .24, 0: .18, 5: .19 };
const GOERS = [2, 3, 6, 7, 0, 5, 1, 4];                       /* the two of the front row last: they land before the others */
const LANDS = 2 * Math.PI / 21;                                /* seconds a landing gives and springs back (the knock in fly()): then, at its very size, the figure that stands there takes over */

/** Turns what the engine has written in the rooms into the story's words. */
function speak(rooms: HTMLElement) {
  rooms.querySelectorAll('.roomhead h2, .subtitle, .quote button').forEach(n => n.childNodes.forEach(c => {
    const to = c.nodeType === 3 && ROOM_WORDS[c.nodeValue!.trim()];
    if (to) c.nodeValue = c.nodeValue!.replace(c.nodeValue!.trim(), to);
  }));
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, f: number) => a + (b - a) * f;
const mod = (v: number, n: number) => ((v % n) + n) % n;

/** The crew's way from one screen to the next, carried by the scroll: `to` is where the scroll has it (0–1), `k` where the crew is.
    It never hangs in the air: once the scroll rests, it goes on the way the page was going (near: to the nearer end), and
    stays there until the scroll has caught up or turned back. */
class Hop {
  k = 0; private held: { end: number; at: number } | null = null;
  constructor(private near = false) {}
  jump(to: number) { this.k = to > .5 ? 1 : 0; this.held = null; }
  run(to: number, way: number, idle: boolean, late: boolean, dt: number) {
    if (this.held && (to <= 0 || to >= 1 || (this.held.end ? to < this.held.at - .08 : to > this.held.at + .08))) this.held = null;
    if (idle && !this.held && to > 0 && to < 1) this.held = { end: this.near ? +(to > .5) : way > 0 ? +(to > .06) : +(to > .94), at: to };
    const d = (this.held?.end ?? to) - this.k;
    /* it catches up fast but always arrives at speed, so that it lands instead of drifting in */
    this.k += Math.sign(d) * Math.min(Math.abs(d), (late ? 9 : clamp(Math.abs(d) * 12, 1.2, 1.9)) * dt);
  }
}

/* One figure's way from a to b (its feet and its height, in the pixels of .story). page: what the scroll takes away meanwhile;
   high: how high it jumps; bend: how late it comes down. side: behind which edge of the card it stands (1 top, 2 left,
   3 right): it goes past that edge by `out` (across, up), between `from` and `till` of its way */
type Trip = { ax: number; ay: number; ah: number; bx: number; by: number; bh: number; page: number; high: number; bend: number; side: number; out: [number, number]; from: number; till: number };
/** Up first, clear of where they sat, and only then down. */
function where(p: Trip, k: number) {
  const e = smooth(k), out = p.side ? Math.sin(Math.PI * clamp((k - p.from) / (p.till - p.from))) : 0;
  return {
    x: mix(p.ax, p.bx, e) + (p.side === 2 ? -out : p.side === 3 ? out : 0) * p.out[0],
    y: p.ay + p.page * k + (p.by - p.ay - p.page) * k ** p.bend - p.high * Math.sin(Math.PI * k ** .7) - (p.side === 1 ? out : 0) * p.out[1],
    size: mix(p.ah, p.bh, e)
  };
}

/* What hides a traveller is cut out of a box round the figure: the browser keeps a mask as large as what is drawn here */
type Box = { l: number; t: number; r: number; b: number };
const around = (x: number, y: number, size: number): Box => ({ l: x - size * 1.5, t: y - size * 2, r: x + size * 1.5, b: y + size * .8 });
const polygon = (rule: string, points: number[][]) => `polygon(${rule}${points.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join()})`;
/** all of it that is under a line is hidden (the edge of a table) */
function over(x: number, y: number, size: number, line: (x: number) => number) {
  const { l, t, r } = around(x, y, size), edge = [.6, .3, 0, -.3, -.6].map(n => [x + n * size, line(x + n * size)]);
  return polygon('', [[l, t], [r, t], [r, edge[0][1]], ...edge, [l, edge[4][1]]]);
}
/** all of it that is on the card is hidden: the figure stands behind it */
function behind(x: number, y: number, size: number, card: Box) {
  if (x + size < card.l || x - size > card.r || y + size * .3 < card.t || y - size * 1.4 > card.b) return 'none';
  const { l, t, r, b } = around(x, y, size), a = Math.max(l, card.l), c = Math.max(t, card.t), d = Math.min(r, card.r), e = Math.min(b, card.b);
  return polygon('evenodd,', [[l, t], [r, t], [r, b], [l, b], [l, t], [a, c], [a, e], [d, e], [d, c], [a, c]]);
}
/** A seat is a square box with the picture standing in it: how much of the box one that is wider than tall fills */
const squat = (pic: HTMLImageElement) => pic.naturalWidth ? Math.min(1, pic.naturalHeight / pic.naturalWidth) : 1;
/** at k of its way the figure does not touch the card */
const clear = (p: Trip, k: number, card: Box) => { const { x, y, size } = where(p, k); return x + size * .5 < card.l || x - size * .5 > card.r || y < card.t || y - size > card.b; };

function useStory() {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = root.current!, journey = el.closest<HTMLElement>('.journey')!, tour = journey.querySelector<HTMLElement>('#tour')!, intro = journey.querySelector<HTMLElement>('.crewPlay');
    const get = <T extends HTMLElement>(s: string) => el.querySelector<T>(s)!, all = <T extends HTMLElement>(s: string) => [...el.querySelectorAll<T>(s)];
    const crew = get('.stCrew'), pin = get('.stPin'), words = get('.stWords'), wall = get('.stWall'), colsBox = get('.stCols'), cols = all('.stCol'), card = get('.stCard'), pane = get('.dcWindow');
    const figs = all('.stFig'), marked = get('.dcCrew [data-at=line]'), bars = all('.dcSegs i'), scans = all('.dcScan'), films = all<HTMLVideoElement>('.dcFilm');
    const still = calm(), ac = new AbortController(), wide = matchMedia('(min-width:1100px) and (min-aspect-ratio:4/3)');   /* wide: the card lies on its side, and the wall is only seen from its left edge on (story.css) */
    const hero = lies(journey.querySelector<HTMLElement>('.hero')!), story = lies(el), scene = lies(crew), rooms = lies(tour);
    /* the engine writes its own words into the rooms when it likes: each time they become the story's, before the page is painted */
    const reword = new MutationObserver(() => speak(tour));
    tour.querySelectorAll('.roomhead, .subtitle, .quote').forEach(n => reword.observe(n, { childList: true, characterData: true, subtree: true }));

    let id = 0, last = performance.now(), t = 0, scrolled = -1, rested = 0, way = 1, away = 0, here = false;

    /* one traveller each. The figure at the table (desk), the one at the card (fig) and the one in the room (seat) are hidden while it is on its way.
       The engine never writes a seat's own visibility; how somebody sways in it (actor) the traveller takes on as it comes near */
    type Seat = HTMLElement & { actor?: { r: number; bob: number } };
    const pieces = [...journey.querySelectorAll<HTMLElement>('.rtPiece')], shades = journey.querySelectorAll<HTMLElement>('.rtShadow'), room = tour.querySelector<HTMLElement>('.room.r0');
    const goers = all('.stGo').flatMap(n => {
      const who = +n.dataset.go!, li = el.querySelector<HTMLElement>(`.dcCrew li[data-crew="${who}"]`), seat = tour.querySelector<Seat>(`.r0 .member[data-who="${who}"]`);
      const piece = pieces.findIndex(p => p.dataset.who === String(who)), desk = pieces[piece]?.querySelector<HTMLImageElement>('.rtFig');
      if (!li || !seat || !desk) return [];
      const at = li.dataset.at, [front, side] = li.querySelectorAll('img');
      return [{
        n, who, li, seat, desk, front, side, fig: li.querySelector<HTMLElement>('.stFig')!, shade: shades[piece], mover: n.firstElementChild as HTMLElement, pics: [...n.querySelectorAll('img')],
        lean: parseFloat(li.style.getPropertyValue('--lean')) || 0, hop: .75 + ((who * 5) % 8) / 16, edge: at === 'top' ? 1 : at === 'left' ? 2 : at === 'right' ? 3 : 0,   /* three of them stand behind the card and look out over an edge */
        x: 0, foot: 0, high: 1,                                  /* where the figure at the card stands in its li, and how tall it is */
        k0: 0, landed0: -9, here: false,                         /* table → card: how far, when it landed, and whether it stands at the card */
        k: 0, landed: -9,                                        /* card → room */
        face: -2, clip: 'none'                                   /* which of its pictures the traveller shows (0 at the table, 1 at the card, 2 in the room; -1: none, it waits; -2: it is put away), and what is cut off it */
      }];
    });
    type Goer = (typeof goers)[number];
    const fall = new Hop(true), go = new Hop();
    /* firstGo: nobody has been between the card and the room yet. drops: the crew and the wall have left the table. poured: how far the wall was when
       it was last drawn; lit: how much of it shows */
    let firstGo = true, drops = false, poured = 0, lit = 1;
    let waits = '', dressed = 0;                               /* where the travellers wait for their next flight, and when they were last dressed for it */

    /* A picture that the browser has never drawn is missing for as long as it takes to read it in, half a second in the middle of a flight. So between two
       flights a traveller waits, with all three of its pictures, exactly over the figure that stands there for it, all but clear (story.css) */
    const wear = (g: Goer) => [g.desk.src, (g.fig.classList.contains('look') ? g.side : g.front).src, new URL(files['a' + g.who + (g.seat.dataset.dir ?? 0)], location.href).href].forEach((src, i) => { if (g.pics[i].src !== src) g.pics[i].src = src; });
    const show = (g: Goer, face: number) => {
      if (face === g.face) return;
      if (face < -1 || g.face < -1) g.n.style.visibility = face < -1 ? 'hidden' : 'visible';
      g.pics.forEach((pic, i) => { pic.style.opacity = i === face ? '1' : ''; });
      g.face = face;
    };
    const cut = (g: Goer, clip: string) => { if (clip !== g.clip) g.n.style.clipPath = g.clip = clip; };
    const pose = (g: Goer, x: number, y: number, size: number, turn = 0, stretch = 0) => {
      g.mover.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${turn.toFixed(2)}deg) scale(${(size / 200 * (1 - stretch * .6)).toFixed(4)},${(size / 200 * (1 + stretch)).toFixed(4)})`;
    };
    /** the traveller at k of its way, which ends with its picture `last`: it draws itself together before it goes up, turns half way, and gives when it lands */
    const fly = (g: Goer, p: Trip, k: number, last: number, landed: number, turn: number, bob = 0) => {
      const { x, y, size } = where(p, k), face = k > .5 ? last : last - 1;
      if (g.face < 0) wear(g);                                  /* it leaves as it sits or stands there now */
      else if (face !== g.face && !still) g.mover.firstElementChild!.animate([{ transform: 'scaleX(.72)' }, { transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.23,1,.32,1)' });
      show(g, face);
      const stretch = track(k, [0, 0], [.05, -.1], [.14, .08], [.6, .05], [1, 0]) - knock(t, landed, .2, 21, 6.5);
      pose(g, x, y + bob, size, turn + Math.sin(Math.PI * k) * Math.cos(Math.PI * k * .8) * (p.bx > p.ax ? 9 : -9), stretch);
      return { x, y, size };
    };
    /** nobody is between the card and the room */
    const settle = () => { firstGo = true; goers.forEach(g => { g.k = 0; g.seat.style.visibility = ''; }); };

    /* the wall behind the card */
    const speed = [80, -104, 126, -90, 104];
    const run = cols.map((_, i) => ({ y: 300 + i * 190, v: speed[i], from: 0, to: 0, v0: 0 }));
    /* stop: when it stopped on the hit (-1: it runs). there: the crew stands at the card. look: they look at the hit. found: the card has been told of it.
       used: the card is no longer as it was at first */
    let pitch = 1, tall = 1, mid = 1, pinH = 1, stop = -1, wait = 0, there = false, look = false, found = false, used = false;
    const measure = () => {
      const [a, b] = cols[0].children as unknown as HTMLElement[];
      tall = a.offsetHeight; pitch = b.offsetTop - a.offsetTop || 1; pinH = pin.offsetHeight;
      const w = pane.getBoundingClientRect(); mid = w.top + w.height / 2 - wall.getBoundingClientRect().top;   /* where the card's window is */
      goers.forEach(g => { g.x = g.fig.offsetLeft; g.high = g.fig.offsetHeight; g.foot = g.fig.offsetTop + g.high; });
      const c = run[HITCOL];
      if (stop >= 0) { c.y = c.from = c.to = rest(); draw(); }   /* it has stopped on the hit: it stays there at any size */
    };
    const lap = () => pitch * WALL[0].length;
    const rest = () => WALL[HITCOL].indexOf(HIT) * pitch + tall / 2 - mid;
    const draw = () => cols.forEach((c, i) => { c.style.transform = `translate3d(0,${-mod(run[i].y, lap())}px,0)`; });
    const ro = new ResizeObserver(measure);
    ro.observe(wall); ro.observe(pin); measure();
    /* the columns come as the table's wall arrives. They are never quite gone, so that the browser has them ready */
    const fade = (k: number) => {
      colsBox.style.opacity = still ? '' : Math.max(.002, smooth(clamp((k - .62) / .24))).toFixed(3);
      words.style.opacity = still || wide.matches ? '' : smooth(clamp((k - .5) / .3)).toFixed(3);   /* where the words stand over the wall, they wait until it has gone by */
    };
    fade(0);

    /* the clip under the card. film: which of the three is on; u: how far it is; cue: the scene that is on; through: when it
       came to its end; told: what the card was told last */
    let film = 0, u = 0, cue = 0, through = -1, told = '';
    const tell = (now: Live) => {
      const key = [now.film, now.n, now.done].join();
      if (key === told) return;
      told = key; marked.style.setProperty('--line', String(now.n));
      wall.dispatchEvent(new CustomEvent<Live>('scene', { detail: now }));
    };
    const hit = (on: boolean) => { found = on; wall.dispatchEvent(new CustomEvent('hit', { detail: on })); };
    /** the card as it was at first. Not while somebody sees it */
    const tidy = () => {
      used = false;
      films.forEach(v => { if (v.readyState && v.currentTime) v.currentTime = 0; });
      film = u = cue = 0; through = -1; play.film = play.u = play.n = 0; play.seek = null;
      tell({ film: 0, n: 0, done: false }); hit(false);
      scans.forEach(s => { s.style.transform = ''; }); bars.forEach(b => { b.style.transform = 'scaleX(0)'; }); figs.forEach(f => f.classList.remove('look'));
    };
    const LONG = .55;                                          /* seconds the wall takes to stop */
    const focus = () => {
      if (used) tidy();
      used = true; stop = t;
      run.forEach((c, i) => {
        c.from = c.y; c.v0 = c.v;
        if (i !== HITCOL) { c.to = c.y + Math.sign(c.v) * lap() * .55; return; }
        c.to = rest() + Math.ceil((c.y + lap() * .12 - rest()) / lap()) * lap();
        if (still) c.y = c.to;
      });
      wall.classList.add('on');
    };
    const release = () => { stop = -1; wait = 0; look = false; films.forEach(v => v.paused || v.pause()); wall.classList.remove('on'); };
    /* The clip plays, and the card keeps time with it: the line that reads it, the bars, the scene that is open. Whoever
       takes hold of the card (Decode.tsx) says which clip or which second it goes to. At its end it is stamped, and the
       next of the three comes */
    const turnFilm = (dt: number) => {
      let jump = false, runs = false;
      const to = (at: number) => { u = at; cue = sceneAt(film, at); through = -1; jump = true; };
      if (play.film !== film) { film = play.film; to(0); }
      if (play.seek != null) { to(play.seek); play.seek = null; }
      const v = films[film];
      if (still) u = sceneStart(film, cue) + .4;
      else if (through >= 0) { if (t - through > STAMP && !play.grab) { if (play.stay) to(0); else play.film = (film + 1) % CASES.length; } }
      else { runs = true; cue = sceneAt(film, u); if (u >= WHOLE - .05 || v.ended) { through = t; runs = false; } }

      films.forEach(o => { if (o !== v && !o.paused) o.pause(); });
      if (v.readyState) {
        if (runs) {
          if (jump || (!v.seeking && Math.abs(v.currentTime - u) > .6)) v.currentTime = u;
          if (v.paused) v.play().catch(() => {});
        } else {
          if (!v.paused) v.pause();
          if (through < 0 && !v.seeking && Math.abs(v.currentTime - u) > .06) v.currentTime = u;
        }
      }
      if (runs && !v.seeking) u = v.readyState > 1 && !v.paused ? v.currentTime : Math.min(WHOLE, u + dt);   /* the clip has the time; where it cannot play, the clock */
      play.u = u; play.n = cue;
      const done = through >= 0;
      scans[film].style.transform = `translateY(${(done ? 100 : u / WHOLE * 100).toFixed(2)}%)`;
      bars.forEach((b, i) => { const a = sceneStart(film, i); b.style.transform = `scaleX(${done || i < cue || (still && i === cue) ? 1 : i > cue ? 0 : clamp((u - a) / (sceneStart(film, i + 1) - a - .05)).toFixed(3)})`; });
      tell({ film, n: cue, done });
    };
    const turnWall = (dt: number) => {
      const s = stop < 0 ? -1 : t - stop;
      run.forEach((c, i) => {
        if (s < 0) { if (!still) { c.v = speed[i]; c.y += c.v * dt; } return; }
        /* the whole wall searches: every column leaves at the speed it had, runs on, and comes to rest, one of them on the hit */
        const f = clamp(s / LONG);
        c.y = still ? c.to : c.from + (c.to - c.from) * f * f * (3 - 2 * f) + c.v0 * LONG * f * (1 - f) ** 2;
      });
      draw();
      if (s < 0) return;
      if (s > LONG || still) turnFilm(dt);
      if (s > LONG * .45) look = true;
      /* now the card opens its pages and gets its keys: once the page stands, or a moment later */
      if (!found && (still || (s > LONG * .7 && (!travelling() || s > LONG * 2)))) hit(true);
    };

    const rect = (n: Element) => n.getBoundingClientRect(), nowhere = new DOMRect();
    const frame = (now: number) => {
      id = requestAnimationFrame(frame);
      const dt = Math.min(.05, (now - last) / 1000), y = pageY(now), h = innerHeight, moved = y - scrolled;
      last = now; scrolled = y;
      if (Math.abs(moved) > .5) { rested = 0; way = Math.sign(moved); } else rested += dt;
      if (!here) { here = true; speak(tour); studioTeam.forEach(m => { m[4] = CREW_LINES[m[0]] ?? m[4]; }); }
      /* start: where the page moves on from the table. A window further up or down nobody is in the air and nothing plays: one frame puts everything
         away, then this rests */
      const start = Math.max(0, hero.top + hero.high - h), top = scene.top, far = y < start - h * .5 && !fall.k && !go.k ? -1 : y > story.top + story.high + h ? 1 : 0;
      if (far && far === away) return;
      away = far; t += dt;
      const leap = Math.abs(moved) > h * .6, idle = rested > .5;   /* leap: the page is somewhere else at once, and so is everybody */

      /* from where the table lets go to where the card's screen is up (0), and from where that lets go to where the room is up (3), the table, the
         card and the seats stand still on the page. late: the page has gone by, they hurry */
      const from0 = start + h * .06, end0 = top - h * .1, late0 = y > top + h * .25;
      const from3 = Math.max(top + scene.high - pinH, rooms.top - h) + h * .08, end3 = rooms.top - h * .14, late3 = y > rooms.top - 2;
      const served = (go.k > 0 || y > from3 - h * .2) && !!room && room.style.visibility !== 'hidden' && Math.abs(rect(room).left) < innerWidth * .5;   /* the first room is the one that is on */

      /* table → card. Nobody goes back to the table before all have come back from the room */
      const to0 = served && go.k > 0 ? 1 : clamp((y - from0) / (end0 - from0));
      if (still || leap || (late0 && !fall.k)) fall.jump(to0); else fall.run(to0, way, idle, late0, dt);
      goers.forEach(g => { const was = g.k0; g.k0 = clamp((fall.k - DROP[g.who]) / FALL); if (g.k0 === 1 && was < 1) g.landed0 = t; g.here = g.k0 === 1 && (still || late0 || t - g.landed0 > LANDS); });
      /* card → room. Nobody leaves the card before all have come to it */
      if (!served || far) { if (y < from3) go.jump(0); if (!firstGo) settle(); if (far || y > from3) { waits = ''; goers.forEach(g => show(g, -2)); } }
      else {
        const to3 = fall.k < 1 ? 0 : clamp((y - from3) / (end3 - from3));
        if (firstGo || still || leap) { go.jump(to3); firstGo = false; } else go.run(to3, way, idle, late3 || y < top - 2, dt);
        goers.forEach(g => { const was = g.k; g.k = clamp((go.k - LEAVE[g.who]) / FLIGHT); if (g.k === 1 && was < 1) g.landed = t; });
      }
      const falling = fall.k > 0 ? goers.filter(g => !g.here) : [], going = goers.filter(g => g.here && g.k > 0 && !(g.k === 1 && (still || late3 || t - g.landed > LANDS)));

      /* where everything is */
      const tb = tableNow, sk = still ? 0 : fall.k, pours = !!tb.stage && (sk !== poured || (sk > 0 && sk < 1)), asks = pours || falling.length > 0 || going.length > 0;
      const box = asks ? rect(el) : nowhere, cr = asks ? rect(card) : nowhere, sr = pours ? rect(tb.stage!) : nowhere, wr = pours ? rect(wall) : nowhere, col = pours ? rect(cols[HITCOL]) : nowhere;
      const ends0 = falling.map(g => [rect(g.desk), rect(g.li)]), ends3 = going.map(g => [rect(g.li), rect(g.seat)]);
      /* the page stands: whoever was not left here by a flight takes their place for the next one */
      const spot = still || rested < .25 || travelling() || far || falling.length || going.length ? '' : [fall.k, go.k, innerWidth, h].join(), wait0 = spot && spot !== waits ? rect(el) : null;
      const places = wait0 && goers.map(g => rect(g.k ? g.seat : g.k0 ? g.li : g.desk));
      const edges: Box = { l: cr.left - box.left, t: cr.top - box.top, r: cr.right - box.left, b: cr.bottom - box.top };

      /* and now everything moves */
      journey.classList.toggle('stServed', rooms.top - y < h * .04);
      if (intro?.title === 'Pause introductions') intro.click();   /* the old line-up is out of sight here, and must not introduce itself and scroll the page on */
      if (drops || fall.k > 0) {                                /* the table rests as long as they are away from it (Roundtable.tsx); a shadow goes as its figure lifts */
        drops = tb.taken = fall.k > 0;
        goers.forEach(g => { g.desk.style.opacity = drops ? '0' : ''; g.shade.style.opacity = String((g.who ? .12 : .2) * (1 - clamp(g.k0 / .12))); });
      }
      if (spot && t - dressed > .5) { dressed = t; goers.forEach(wear); }
      if (places) {
        waits = spot;
        goers.forEach((g, n) => {
          const r = places[n], x = r.left - wait0!.left, y = r.top - wait0!.top;
          show(g, -1);
          if (g.k0 && !g.k) pose(g, x + g.x, y + g.foot, g.high, g.lean); else pose(g, x + r.width / 2, y + r.height, r.height * (g.k ? squat(g.pics[2]) : 1));
        });
      }
      falling.forEach((g, n) => {
        const [a, r] = ends0[n], k = g.k0;
        const p: Trip = { ax: a.left + a.width / 2 - box.left, ay: a.bottom - box.top, ah: a.height, bx: r.left + g.x - box.left, by: r.top + g.foot - box.top, bh: g.high,
          page: (end0 - from0) * FALL, high: Math.min(h * .16, 150) * g.hop, bend: 2.2, side: g.edge, out: [g.high * 1.4, g.high * .7], from: .4, till: 1 };
        const at = fly(g, p, k, 1, g.landed0, g.lean * smooth(clamp((k - .7) / .3)));
        /* what hides it. At first the table's rim, if it sat behind it: the line sinks to its feet as it rises, and is gone at the top of its hop. In the
           end the card, from where it has come round its edge */
        let clip = 'none';
        if (k < .2 && +g.desk.parentElement!.style.zIndex < 50) {
          let top = .02;
          for (let q = .03; q < .2; q += .01) if (where(p, q).y < where(p, top).y) top = q;
          if (k < top) {
            const cx = sr.left + tb.cx - box.left, cy = sr.top + tb.cy - box.top, rim = (x: number) => cy - tb.ry * 1.005 * Math.sqrt(Math.max(0, 1 - ((x - cx) / tb.rx) ** 2)), then = where(p, top);
            const sinks = Math.max(0, then.y - rim(then.x)) * smooth(k / top);
            clip = over(at.x, at.y, at.size, x => rim(x) + sinks);
          }
        } else if (g.edge && k > .45) {
          let round = 1; while (round > .45 && !clear(p, round, edges)) round -= .01;
          if (round > .45 && k > round) clip = behind(at.x, at.y, at.size, edges);
        }
        cut(g, clip);
      });
      going.forEach((g, n) => {
        const [r, s] = ends3[n], k = g.k, sits = smooth(clamp((k - .85) / .15)), sway = g.seat.actor;
        const p: Trip = { ax: r.left + g.x - box.left, ay: r.top + g.foot - box.top, ah: g.high, bx: s.left + s.width / 2 - box.left, by: s.bottom - box.top, bh: s.height * squat(g.pics[2]),
          page: (end3 - from3) * FLIGHT, high: Math.min(h * .13, 130) * g.hop, bend: 2, side: g.edge, out: [g.high * .6, g.high * .3], from: 0, till: .5 };
        const at = fly(g, p, k, 2, g.landed, g.lean * (1 - smooth(clamp(k / .3))) + (sway?.r ?? 0) * sits, (sway?.bob ?? 0) * s.width * sits);
        /* what hides it: the card, until it is clear of it; in the end the table's edge */
        let clip = 'none';
        if (g.edge && k < .2) {
          let free = 0; while (free < .2 && !clear(p, free, edges)) free += .005;
          if (k < free) clip = behind(at.x, at.y, at.size, edges);
        } else if (RIM[g.who] && k > .5) {
          const line = p.by - RIM[g.who] * s.height;
          if (at.y > line - at.size * .2) clip = over(at.x, at.y, at.size, () => line);
        }
        cut(g, clip);
      });
      goers.forEach(g => {
        const flies = falling.includes(g) || going.includes(g), gone = !g.here || g.k > 0, looks = g.fig.classList.contains('look');
        if (!flies && g.face >= 0) { show(g, -1); cut(g, 'none'); }
        g.fig.style.visibility = gone ? 'hidden' : ''; g.li.classList.toggle('away', gone);
        if (g.here ? look && !looks : looks) g.fig.classList.toggle('look');   /* whoever has left the card looks at it no longer */
        if (!firstGo) { const sits = g.k > 0 && !flies; g.seat.style.visibility = sits ? '' : 'hidden'; g.seat.classList.toggle('sits', sits); }
      });

      /* the wall: the table's own (hero/toks.tsx). It grows until its posts are as large as this screen's clips, and gives way to them */
      if (pours) {
        poured = sk;
        const goal = sk < .86 ? 1 : 1 - smooth((sk - .86) / .14);
        lit = !sk ? 1 : goal < lit ? goal : Math.min(goal, lit + dt * 5);
        tb.posts!.style.opacity = sk ? lit.toFixed(3) : '';
        fade(sk);
        if (sk < 1) {
          const e = smooth(clamp(sk / .84)), a0 = tb.rx * tb.open, b0 = tb.ry * tb.open, w0 = WIDE * tb.ry / HIGH, w = w0 * (col.width / w0) ** e;
          const l1 = (wide.matches ? cr.left : wr.left) - sr.left, r1 = (wide.matches ? innerWidth : wr.right) - sr.left, t1 = wr.top - sr.top, b1 = wr.bottom - sr.top;
          tb.pour!(tb.run, 1, mix(tb.cx, col.left + col.width / 2 - sr.left, e), mix(tb.cy, (t1 + b1) / 2, e), 1, HIGH * w / WIDE, tb.u, LEAN * (1 - smooth(clamp(sk / .5))));   /* it lies back as on the table, and stands up as it leaves */
          /* its left edge is in place early: the words of this screen come up beside it, not over it */
          const l = mix(tb.cx - a0, l1, smooth(clamp(sk / .46))), r = mix(tb.cx + a0, r1, e), tp = mix(tb.cy - b0, t1, e), bt = mix(tb.cy + b0, b1, e), round = Math.min(24, col.width * .06);
          tb.posts!.style.clipPath = `inset(${tp.toFixed(1)}px ${(sr.width - r).toFixed(1)}px ${(sr.height - bt).toFixed(1)}px ${l.toFixed(1)}px round ${mix(a0, round, e).toFixed(1)}px / ${mix(b0, round, e).toFixed(1)}px)`;
        }
      }

      /* the crew has come to the card: the wall finds its hit. They leave it: the clip stops, and once nobody sees it any more the card is made ready
         for the next time */
      if (there ? fall.k < .9 : fall.k === 1) { there = !there; if (!there) release(); }
      const out = y > top + scene.high - 1 || y + h < top;
      if (used && !there && (out || !fall.k)) tidy();
      wall.classList.toggle('rest', out);
      if (out) { films.forEach(v => v.paused || v.pause()); return; }
      if (there && stop < 0 && (wait += dt) > (still ? 0 : .06)) focus();
      turnWall(dt);
    };

    /* whatever leads to the screens these stand in for ("how it works", #team in the address, the canvas's way back)
       arrives here instead */
    const flow = journey.querySelector<HTMLElement>('.stFlow')!, goTo = Element.prototype.scrollIntoView;
    const old = [['proof', crew], ['brief', crew], ['team', crew], ['premiere', flow], ['canvas', flow]] as const;
    old.forEach(([key, to]) => { const n = document.getElementById(key); if (n) n.scrollIntoView = o => goTo.call(to, o); });
    document.addEventListener('click', e => {
      const a = (e.target as Element).closest?.('a[href^="#"]'), to = old.find(([key]) => a?.getAttribute('href') === '#' + key)?.[1];
      if (!to || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      to.scrollIntoView({ behavior: still ? 'instant' : 'smooth' });
    }, { capture: true, signal: ac.signal });
    id = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(id); ac.abort(); ro.disconnect(); reword.disconnect(); settle();
      old.forEach(([key]) => { delete (document.getElementById(key) as Partial<HTMLElement> | null)?.scrollIntoView; });
      tableNow.taken = false; goers.forEach(g => { g.desk.style.opacity = ''; }); if (tableNow.posts) tableNow.posts.style.opacity = '';
      journey.classList.remove('stServed');
    };
  }, []);
  return root;
}

export default function Story() {
  const root = useStory();
  const [traveler, setTraveler] = useState<Element | null>(null);          /* where the visitor's thing stands in the rooms */
  useLayoutEffect(() => setTraveler(document.querySelector('.traveler')), []);
  return (
    <div className="story" ref={root}>
      <section className="stCrew" aria-labelledby="stCrewTitle">
        <div className="stPin">
          <div className="stWords">
            <h2 id="stCrewTitle">Every hit has a structure.</h2>
            <p>Meet the crew that knows why.</p>
          </div>
          <div className="stWall">
            <div className="stCols" aria-hidden="true">
              {WALL.map((ids, i) => (
                <div className="stCol" key={i}>
                  {[0, 1, 2].flatMap(n => ids.map(id => (
                    <div className={id === HIT ? 'stTile hit' : 'stTile'} key={n + '-' + id}><img src={id === HIT ? CASES[0].thumb : tile(id) + '.webp'} alt="" draggable={false} /></div>
                  )))}
                </div>
              ))}
            </div>
            <Decode />
          </div>
        </div>
      </section>
      {GOERS.map(who => <div className="stGo" key={who} data-go={who} aria-hidden="true"><i><span>{[0, 1, 2].map(i => <img key={i} alt="" decoding="sync" />)}</span></i></div>)}
      {/* what is promoted: chosen on the table, carried through the rooms, and changed in the corner of every room after it */}
      <TablePick />
      {traveler && createPortal(<Yours />, traveler)}
      <KindDock />
    </div>
  );
}
