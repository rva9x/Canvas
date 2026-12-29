/* The finished cut goes on to the next screen, and lands in the canvas (Yiru, 2026-12-29: "这个成片要和下一屏有衔接哦";
   shown it landing beside the headline: "像最开始你给我的方案一样，就是直接放到这个 Canvas 里面的这个部分", with an arrow to the
   right part of the frame. The first version of the page had the film standing on the canvas board, at its right end).
   In the edit room it plays on the monitor (tour/EditRoom.tsx). When the page moves on, it comes off the screen, the
   monitor says the file is saved, and the cut lands on the canvas board, in the right part of the frame, under the
   name of its file: the canvas plays on beside it and keeps that part clear (cutPlace.ts, Flow.tsx).
   On a phone the frame holds a small still of the canvas; there the cut stands on the frame's top right corner.
   It is one more traveller of the story, and moves as the others do (Story.tsx): the scroll carries it, both ways.
   From where the tour lets go of its pin, the monitor and the frame both stand still on the page, so the flight is a
   path between two fixed places. They are more than a window apart, so if the visitor stops halfway it goes to
   whichever of the two is in sight.
   The picture here is this component's own <video>: in its place it is not moved at all, and on the way it is moved
   back towards the monitor. The monitor's video is the engine's (it plays, pauses and scrubs it); the two are kept
   at the same moment of the cut, so the picture goes on where they change over.
   Styles: final-cut.css. */
import { useLayoutEffect, useRef } from 'react';
import { calm } from '../hero/clock';
import { knock, smooth } from '../hero/timeline';
import { CUT_ON, CUT_SHARE } from './cutPlace';
import { useKindSet } from './kind';
import './final-cut.css';

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, f: number) => a + (b - a) * f;
/* the most of the way it covers in a second, and the same when the page is already far past */
const FAST = 2.4, LATE = 9;

function useFlight() {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const slot = root.current, tour = document.querySelector<HTMLElement>('#tour'), pin = tour?.querySelector<HTMLElement>('.tourpin');
    const display = tour?.querySelector<HTMLElement>('.display'), stage = slot?.parentElement, board = stage?.querySelector<HTMLElement>('.mvFrame');
    if (!slot || !tour || !pin || !display || !stage || !board) return;
    const mover = slot.querySelector<HTMLElement>('.flFilm')!, mine = mover.querySelector('video')!;
    const still = calm();
    /* the styles place the cut from the frame's size and the share of it that is the cut's (final-cut.css); the
       screen's headline row reads them too, so they are given to the whole screen */
    const screen = stage.closest<HTMLElement>('.stFlow') ?? stage;
    const fit = () => { screen.style.setProperty('--fw', board.offsetWidth + 'px'); screen.style.setProperty('--fh', board.offsetHeight + 'px'); };
    const ro = new ResizeObserver(fit);
    screen.style.setProperty('--share', String(CUT_SHARE));
    ro.observe(board); fit();
    let id = 0, last = performance.now(), t = 0, first = true, scrolled = -1, rested = 0, way = 1;
    /* k: how far it is, 0 on the monitor, 1 on the canvas. held: the end it goes to by itself once the scroll rests */
    let k = 0, landed = -9, held: { end: number; at: number } | null = null, out = false, shown = false, moved = false, tick = '';
    let film: HTMLElement | null = null, theirs: HTMLVideoElement | null = null;

    const home = () => { if (moved) { moved = false; mover.style.transform = mover.style.borderRadius = mover.style.boxShadow = ''; } };
    /* the monitor without its film: the file's name with a tick (.savedCut), as after an export */
    const leave = (on: boolean, saved = 1) => {
      if (on !== out) { out = on; if (on) display.dataset.cut = 'out'; else delete display.dataset.cut; }
      const v = on ? saved.toFixed(3) : '';
      if (v !== tick) { tick = v; if (on) display.style.setProperty('--exported', v); else display.style.removeProperty('--exported'); }
    };
    const show = (on: boolean) => { if (on !== shown) { shown = on; mover.style.visibility = on ? 'visible' : 'hidden'; } };
    /* its place on the canvas says whether the cut is there (.in) or still to come */
    const place = () => slot.classList.toggle('in', k === 1);
    /* nothing is on its way: it is on the monitor, or in its place */
    const rest = (at: number) => { k = at; held = null; leave(at > 0); show(at > 0); home(); place(); };

    const frame = (now: number) => {
      id = requestAnimationFrame(frame);
      const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
      if (!slot.offsetHeight) {                                /* another version of the page is on: leave nothing behind */
        if (!first) { first = true; rest(0); mine.pause(); }
        return;
      }
      const y = scrollY, h = innerHeight;
      if (Math.abs(y - scrolled) > .5) { rested = 0; way = Math.sign(y - scrolled); } else rested += dt;
      scrolled = y;
      /* far from where the two screens meet there is nothing to do: still deep in the tour it is on the monitor, a
         long way down the page it is in its place */
      const foot = tour.getBoundingClientRect().bottom, far = foot > pin.offsetHeight + h * 1.6 ? 0 : foot < -h * 3 ? 1 : -1;
      if (far >= 0) { if (k !== far || first) { first = false; rest(far); } if (!mine.paused) mine.pause(); return; }

      if (!film?.isConnected) { film = display.querySelector<HTMLElement>('.stYours.film'); theirs = film?.querySelector('video') ?? null; }
      const b = slot.getBoundingClientRect(), a = film?.getBoundingClientRect();
      const bx = b.left + b.width / 2, by = b.top + b.height / 2;
      /* where the scroll has it: from just after the tour lets go, while the monitor is still in the window, to
         where its place on the canvas has come up to the middle of the window */
      const let0 = y + foot - pin.offsetHeight;
      const from = let0 + h * .05, end = Math.max(from + h * .35, y + by - h * .56);
      const to = clamp((y - from) / (end - from));
      /* the edit room is the one that is on, and its film stands in it */
      const served = !!a && a.width > 0 && a.right > 0 && a.left < innerWidth;

      const was = k;
      if (first || still || !a || !served) { k = to > .5 ? 1 : 0; held = null; first = false; }
      else {
        if (held && (held.end ? to >= 1 || to < held.at - .08 : to <= 0 || to > held.at + .08)) held = null;
        if (rested > .5 && !held && to > 0 && to < 1) {
          /* left alone on the way, it goes on the way the page was going if that end is in sight (a third of it at
             least), and back to the other if it is not: it is never left out of the window */
          const there = b.top + b.height / 3 < h && b.bottom > 0, back = a.bottom - a.height / 3 > 0 && a.top < h;
          held = { end: way > 0 ? +(there || !back) : +!(back || !there), at: to };
        }
        const d = (held?.end ?? to) - k, late = y > end + h * .6 || y < from - h * .5;
        /* it catches up fast but always arrives at speed, so that it lands instead of drifting in */
        k += Math.sign(d) * Math.min(Math.abs(d), (late ? LATE : clamp(Math.abs(d) * 12, 1.2, FAST)) * dt);
        if (k === 1 && was < 1) landed = t;
      }

      /* the two videos. On the monitor the engine's leads and this one follows unseen, ready to take over; away from
         it this one leads, and the engine's is put at the same moment when the cut comes back */
      const long = mine.duration || 5.8, apart = (p: number, q: number) => { const d = Math.abs(p - q) % long; return Math.min(d, long - d); };
      const near = y > let0 - h * .9;
      if (near && mine.preload !== 'auto') mine.preload = 'auto';
      if (k === 0) {
        if (was > 0 && theirs && apart(theirs.currentTime, mine.currentTime) > .04) theirs.currentTime = mine.currentTime;
        if (theirs && near && served && b.top < h * 3) {
          if (theirs.paused !== mine.paused) theirs.paused ? mine.pause() : mine.play().catch(() => {});
          if (!mine.seeking && mine.readyState && apart(mine.currentTime, theirs.currentTime) > (theirs.paused ? .04 : .14)) mine.currentTime = theirs.currentTime;
        } else if (!mine.paused) mine.pause();
      } else {
        /* (with reduced motion it stands there as a still: its first picture, or where the monitor had it) */
        const seen = !still && (k < 1 || (b.bottom > 0 && b.top < h));
        if (seen === mine.paused) seen ? mine.play().catch(() => {}) : mine.pause();
        if (k < 1 && theirs && !theirs.paused && !theirs.seeking && apart(theirs.currentTime, mine.currentTime) > .14) theirs.currentTime = mine.currentTime;
      }

      leave(k > 0, smooth(clamp(k / .2)));
      show(k > 0);
      if (k !== was) place();
      if (k === 0 || !a || !served) { home(); return; }
      const give = knock(t, landed, .04, 22, 7);
      if (k === 1 && Math.abs(give) < .0015) { home(); return; }

      /* off the screen and a little towards the visitor, then straight down past the keyboard, out of the room: only
         under the room does it turn to the side, so it never goes across the two who sit at the desk. The last of the
         way is straight down again, on to its place. The scroll takes the page up meanwhile: in the window the cut
         sinks slowly, from the monitor's height to the canvas's */
      const e = smooth(k), air = Math.sin(Math.PI * k), side = smooth(clamp((k - .36) / .5));
      const ax = a.left + a.width / 2, ay = a.top + a.height / 2;
      const x = mix(ax, bx, side), top = mix(ay, by, k);
      const size = mix(a.height, b.height, e) / b.height * (1 + .06 * air) * (1 - give);
      /* it leans into the turn */
      const lean = Math.sin(Math.PI * side) * (bx < ax ? -7 : 7);
      moved = true;
      mover.style.transform = `translate3d(${(x - bx).toFixed(1)}px,${(top - by).toFixed(1)}px,0) rotate(${lean.toFixed(2)}deg) scale(${size.toFixed(4)})`;
      /* its corners and its shadow are given in the place's own size: the scale is taken out again */
      const round = mix(parseFloat(getComputedStyle(film!).borderTopLeftRadius) || 0, parseFloat(getComputedStyle(slot).borderTopLeftRadius) || 0, e);
      mover.style.borderRadius = (round / size).toFixed(2) + 'px';
      mover.style.boxShadow = air > .01 ? `0 ${(16 * air / size).toFixed(1)}px ${(38 * air / size).toFixed(1)}px rgba(12,14,18,${(.3 * air).toFixed(3)})` : '';
    };
    id = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(id); ro.disconnect(); leave(false); };   /* (the place itself goes with the component) */
  }, []);
  return root;
}

/** The cut on the canvas: the place it lands in, with its file's name, and the picture that flies there. */
export default function FinalCut() {
  return CUT_ON ? <Landed /> : null;
}

function Landed() {
  const { film } = useKindSet(), root = useFlight();
  return (
    <div className="flCut" ref={root} role="img" aria-label={'The finished cut, ' + film.file + '. ' + film.says}>
      <b>{film.file}</b>
      <i className="flFilm"><video src={film.src} poster={film.poster} muted loop playsInline preload="none" /></i>
    </div>
  );
}
