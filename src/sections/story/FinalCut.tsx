/* The finished cut goes on to the next screen, and lands in the canvas (Yiru, 2026-12-29: "这个成片要和下一屏有衔接哦";
   shown it landing beside the headline: "像最开始你给我的方案一样，就是直接放到这个 Canvas 里面的这个部分", with an arrow to the
   right part of the frame).
   In the edit room it plays on the monitor (tour/EditRoom.tsx). When the page moves on, it comes off the screen, the
   monitor says the file is saved, and the cut lands on the canvas board, in the right part of the frame, under the
   name of its file: the canvas plays on beside it and keeps that part clear (FlowFive.tsx).
   On a phone the frame holds a small still of the canvas; there the cut stands on the frame's top right corner.
   It is one more traveller of the story, and moves as the others do (Story.tsx): the scroll carries it, both ways.
   From where the tour lets go of its pin, the monitor and the frame both stand still on the page, so the flight is a
   path between two fixed places. They are more than a window apart, so if the visitor stops halfway it goes to
   whichever of the two is in sight.
   The picture here is this component's own film, drawn on a canvas (film.ts). The monitor's is the engine's (it plays, pauses
   and scrubs it). While the edit room is on, this one lies over the monitor all but clear and plays along, so that at the start
   of the way it is there at once, with the same picture. In its place on the canvas it is not moved at all.
   Styles: final-cut.css. */
import { useLayoutEffect, useRef } from 'react';
import { lies, pageExact, pageY, turns } from '../../engine/page';
import { calm } from '../hero/clock';
import { knock, smooth } from '../hero/timeline';
import { draw } from './film';
import { useKindSet } from './kind';
import { travelling } from './travel';
import './final-cut.css';

/** The share of the frame's width, on its right, that is the cut's: the canvas keeps it clear (Flow.tsx). */
const CUT_SHARE = .2;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, f: number) => a + (b - a) * f;
/* the most of the way it covers in a second, and the same when the page is already far past */
const FAST = 2.4, LATE = 9;

/** where a picture stands: its middle (across the window, and down the pin or the page), how high it is and how round its corners */
type Spot = { x: number; y: number; high: number; round: number };

/** How far a film is behind another of the same length that goes round and round (s). */
const behind = (one: HTMLVideoElement, lead: HTMLVideoElement) => { const long = lead.duration || 5.8, d = lead.currentTime - one.currentTime; return d - Math.round(d / long) * long; };
/** It keeps up with the other: a touch faster or slower until both show the same picture. Only from far off it jumps. */
function follow(one: HTMLVideoElement, lead: HTMLVideoElement) {
  if (one.seeking || !one.readyState) return;
  const d = behind(one, lead);
  if (Math.abs(d) > .5 || (lead.paused && Math.abs(d) > .04)) { one.currentTime = lead.currentTime; return; }
  const pace = Math.abs(d) < .02 ? 1 : 1 + clamp(d * 2, -.25, .25);
  if (Math.abs(one.playbackRate - pace) > .03 || (pace === 1 && one.playbackRate !== 1)) one.playbackRate = pace;
}

function useFlight() {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const slot = root.current, room = document.querySelector<HTMLElement>('#tour'), pin = room?.querySelector<HTMLElement>('.tourpin');
    const display = room?.querySelector<HTMLElement>('.display'), saved = display?.querySelector<HTMLElement>('.savedCut'), film = display?.querySelector<HTMLElement>('.stYours.film'), theirs = film?.querySelector('video');
    const screen = slot?.closest<HTMLElement>('.stFlow'), board = screen?.querySelector<HTMLElement>('.mvFrame');
    if (!slot || !room || !pin || !display || !saved || !film || !theirs || !screen || !board) return;
    const mover = slot.querySelector<HTMLElement>('.flFilm')!, shade = mover.querySelector<HTMLElement>('.flShade')!, pic = mover.querySelector<HTMLElement>('.flPic')!, mine = mover.querySelector('video')!;
    const still = calm(), tour = lies(room);
    /* the styles place the cut from the frame's size and the share of it that is the cut's (final-cut.css); the
       screen's headline row reads them too, so they are given to the whole screen */
    let high = 0, sure = false, known = -1;
    const fit = () => { const w = board.offsetWidth, h = board.offsetHeight; high = pin.offsetHeight; screen.style.setProperty('--fw', w + 'px'); screen.style.setProperty('--fh', h + 'px'); sure = false; };
    const ro = new ResizeObserver(fit);
    screen.style.setProperty('--share', String(CUT_SHARE));
    ro.observe(board); ro.observe(pin); ro.observe(film); fit();

    /* a: on the monitor, down from the top of the pin; b: in the canvas, down from the top of the page. Both hold while the page
       moves, so they are only looked up when something may have moved them, and until the room has slid into its place */
    let a: Spot | null = null, b: Spot = { x: 0, y: 0, high: 1, round: 0 }, on = false, scene: string | undefined;
    const look = (y: number) => {
      const r = film.getBoundingClientRect(), p = pin.getBoundingClientRect().top, s = slot.getBoundingClientRect(), x = r.left + r.width / 2;
      sure = !!a && Math.abs(a.x - x) < .5 && Math.abs(a.high - r.height) < .5; known = turns;
      on = r.width > 0 && r.right > 0 && r.left < innerWidth;      /* the edit room is the one that is on */
      a = { x, y: r.top + r.height / 2 - p, high: r.height || 1, round: parseFloat(getComputedStyle(film).borderTopLeftRadius) || 0 };
      b = { x: s.left + s.width / 2, y: s.top + s.height / 2 + y, high: s.height || 1, round: parseFloat(getComputedStyle(slot).borderTopLeftRadius) || 0 };
    };

    let id = 0, last = performance.now(), t = 0, first = true, scrolled = -1, rested = 0, way = 1;
    /* k: how far it is, 0 on the monitor, 1 on the canvas. held: the end it goes to by itself once the scroll rests. back: when it
       came back to the monitor */
    let k = 0, landed = -9, back = -9, held: { end: number; at: number } | null = null, out = false, tick = '', is = '', moved = '', corner = '';

    /* the monitor without its film: the file's name with a tick (.savedCut), as after an export */
    const leave = (now: boolean, done = 1) => {
      if (now !== out) { out = now; if (now) display.dataset.cut = 'out'; else delete display.dataset.cut; }
      const v = now ? done.toFixed(3) : '';
      if (v !== tick) saved.style.opacity = tick = v;
    };
    /* 'on': it is seen here. 'wait': it lies over the monitor, all but clear. '': it is put away */
    const show = (how: string) => { if (how !== is) { is = how; if (how) mover.dataset.is = how; else delete mover.dataset.is; } };
    const home = () => { if (moved) { mover.style.transform = shade.style.opacity = pic.style.borderRadius = moved = corner = ''; } };
    /* its place on the canvas says whether the cut is there (.in) or still to come */
    const place = () => slot.classList.toggle('in', k === 1);
    /* nothing is on its way: it is on the monitor, or in its place */
    const rest = (at: number) => { k = at; held = null; leave(at > 0); show(at > 0 ? 'on' : ''); home(); place(); };

    /* at k of the way, the pin and the place on the canvas so and so far down the window.
       Off the screen and a little towards the visitor, then straight down past the keyboard, out of the room: only
       under the room does it turn to the side, so it never goes across the two who sit at the desk. The last of the
       way is straight down again, on to its place. The scroll takes the page up meanwhile: in the window the cut
       sinks slowly, from the monitor's height to the canvas's */
    const pose = (a: Spot, k: number, down: number, give: number) => {
      const e = smooth(k), air = Math.sin(Math.PI * k), side = smooth(clamp((k - .36) / .5));
      const size = mix(a.high, b.high, e) / b.high * (1 + .06 * air) * (1 - give);
      const lean = Math.sin(Math.PI * side) * (b.x < a.x ? -7 : 7);              /* it leans into the turn */
      const to = `translate3d(${((a.x - b.x) * (1 - side)).toFixed(2)}px,${(down * (1 - k)).toFixed(2)}px,0) rotate(${lean.toFixed(2)}deg) scale(${size.toFixed(4)})`;
      if (to === moved) return;
      mover.style.transform = moved = to;
      shade.style.opacity = air.toFixed(3);
      const round = (mix(a.round, b.round, e) / size).toFixed(1) + 'px';          /* in the place's own size: the scale is taken out again */
      if (round !== corner) pic.style.borderRadius = corner = round;
    };

    const frame = (now: number) => {
      id = requestAnimationFrame(frame);
      const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
      const y = pageY(now), h = innerHeight, foot = tour.top + tour.high - y;
      if (Math.abs(y - scrolled) > .5) { rested = 0; way = Math.sign(y - scrolled); } else rested += dt;
      scrolled = y;
      /* far from where the two screens meet there is nothing to do: still deep in the tour it is on the monitor, a
         long way down the page it is in its place */
      const far = foot > high + h * 1.6 ? 0 : foot < -h * 3 ? 1 : -1;
      if (far >= 0) { if (k !== far || first) { first = false; rest(far); } if (!mine.paused) mine.pause(); return; }

      /* let0: where the tour lets go of its pin. Another room, or a screen above has grown: the places are looked up again, not
         while the rooms still slide */
      const let0 = tour.top + tour.high - high, near = y > let0 - h * .9;
      if (scene !== pin.dataset.scene || known !== turns) { scene = pin.dataset.scene; sure = false; }
      if (!sure && (!a || !travelling() || y > let0)) look(y);
      const from = let0 + h * .05, end = Math.max(from + h * .35, b.y - h * .56);
      /* where the scroll has it: from just after the tour lets go, while the monitor is still in the window, to
         where its place on the canvas has come up to the middle of the window */
      const to = clamp((pageExact(now) - from) / (end - from)), was = k;
      if ((k === 0 && to > 0) || (k === 1 && to < 1)) look(y);                    /* it sets out */
      const from0 = a!, top = b.y - y - b.high / 2, foot1 = top + b.high;

      if (first || still || !on) { k = to > .5 ? 1 : 0; held = null; first = false; }
      else {
        if (held && (held.end ? to >= 1 || to < held.at - .08 : to <= 0 || to > held.at + .08)) held = null;
        if (rested > .5 && !held && to > 0 && to < 1) {
          /* left alone on the way, it goes on the way the page was going if that end is in sight (a third of it at
             least), and back to the other if it is not: it is never left out of the window */
          const up = from0.y + Math.min(0, let0 - y), there = top + b.high / 3 < h && foot1 > 0, here = up + from0.high / 6 > 0 && up - from0.high / 2 < h;
          held = { end: way > 0 ? +(there || !here) : +!(here || !there), at: to };
        }
        const d = (held?.end ?? to) - k, late = y > end + h * .6 || y < from - h * .5;
        /* it catches up fast but always arrives at speed, so that it lands instead of drifting in */
        k += Math.sign(d) * Math.min(Math.abs(d), (late ? LATE : clamp(Math.abs(d) * 12, 1.2, FAST)) * dt);
        if (k === 1 && was < 1) landed = t;
      }

      /* the two films. On the monitor the engine's leads and this one goes along, ready to take over; away from it this
         one leads, and the engine's goes along unseen, to be at the same picture when the cut comes back */
      if (near && mine.preload !== 'auto') mine.preload = 'auto';
      if (k === 0) {
        if (was > 0) { back = t; if (Math.abs(behind(theirs, mine)) > .04) theirs.currentTime = mine.currentTime; theirs.playbackRate = 1; }
        if (near && on) {
          if (theirs.paused !== mine.paused) theirs.paused ? mine.pause() : mine.play().catch(() => {});
          follow(mine, theirs);
        } else if (!mine.paused) mine.pause();
      } else {
        /* (with reduced motion it stands there as a still: its first picture, or where the monitor had it) */
        const seen = !still && (k < 1 || (foot1 > 0 && top < h));
        if (was === 0) mine.playbackRate = 1;
        if (seen === mine.paused) seen ? mine.play().catch(() => {}) : mine.pause();
        if (k < 1 && !theirs.paused) follow(theirs, mine);
      }

      /* (back on the monitor it stays over it until the engine's film shows the same picture) */
      const over = k > 0 || (theirs.seeking && t - back < .4);
      leave(over, smooth(clamp(k / .2)));
      show(over ? 'on' : near && on && sure ? 'wait' : '');
      if (k !== was) place();
      const give = knock(t, landed, .04, 22, 7);
      if (!is || !on || (k === 1 && Math.abs(give) < .0015)) { home(); return; }
      pose(from0, k, from0.y + Math.min(0, let0 - y) - b.y + y, give);
    };
    id = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(id); ro.disconnect(); leave(false); };   /* (the place itself goes with the component) */
  }, []);
  return root;
}

/** The cut on the canvas: the place it lands in, with its file's name, and the picture that flies there. */
export default function FinalCut() {
  const { film } = useKindSet(), root = useFlight();
  useLayoutEffect(() => { const pic = root.current!.querySelector('.flPic')!; return draw(pic.querySelector('video')!, pic.querySelector('canvas')!); }, [film.src]);
  return (
    <div className="flCut" ref={root} role="img" aria-label={'The finished cut, ' + film.file + '. ' + film.says}>
      <b>{film.file}</b>
      <i className="flFilm">
        <i className="flShade" />
        <span className="flPic">
          <video src={film.src} hidden muted loop playsInline preload="none" />
          <img src={film.poster} alt="" decoding="sync" />
          <canvas key={film.src} />
        </span>
      </i>
    </div>
  );
}
