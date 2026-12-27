/* Behaviour the added screens share: a screen that changes by itself, a clip that plays only in view,
   a canvas board that keeps the page's scale. */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';

const WIDE = '(min-width:1101px)', CALM = '(prefers-reduced-motion: reduce)';

/** A screen with `n` states that moves on by itself every `ms`: only while it is on screen, not while the pointer
    or the keyboard is in it, never again once the visitor has chosen something, and not at all with reduced motion.
    Returns the state shown and a setter; `set(k, true)` records a choice. The screens drawn on the canvas only move
    on a wide page, where they are shown; `narrow` is for a screen that is the same at every width. */
export function useCycle(root: RefObject<HTMLElement | null>, n: number, ms: number, narrow = false) {
  const [at, setAt] = useState(0);
  const chosen = useRef(false), seen = useRef(false), run = useRef(() => {});
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const wide = matchMedia(WIDE), calm = matchMedia(CALM);
    let timer = 0;
    run.current = () => {
      clearInterval(timer);
      timer = 0;
      if (seen.current && !chosen.current && (narrow || wide.matches) && !calm.matches)
        timer = window.setInterval(() => {
          if (!el.matches(':hover') && !el.contains(document.activeElement)) setAt(k => (k + 1) % n);
        }, ms);
    };
    const again = () => run.current();
    const io = new IntersectionObserver(es => { seen.current = es.some(e => e.isIntersecting); again(); }, { threshold: 0.35 });
    io.observe(el);
    wide.addEventListener('change', again);
    calm.addEventListener('change', again);
    return () => { clearInterval(timer); io.disconnect(); wide.removeEventListener('change', again); calm.removeEventListener('change', again); };
  }, [root, n, ms, narrow]);
  const set = useCallback((k: number, picked = false) => {
    if (picked && !chosen.current) { chosen.current = true; run.current(); }
    setAt(((k % n) + n) % n);
  }, [n]);
  return [at, set] as const;
}

/** What a button of such a screen does: pointing at it or tabbing to it shows its state, a click chooses it. */
export const choose = (set: (k: number, picked?: boolean) => void, k: number) => ({
  onMouseEnter: () => set(k),
  onFocus: () => set(k),
  onClick: () => set(k, true)
});

/** True once the element has come within `margin` of the view (and stays true). */
export function useNear(ref: RefObject<Element | null>, margin = '900px 0px', threshold = 0) {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); setNear(true); } }, { rootMargin: margin, threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin, threshold]);
  return near;
}

/** Plays the clips only while `ref` is in view (never with reduced motion), and pauses them when it leaves.
    `ref` is a clip or an element holding clips. A clip without a file yet is left alone: pass what decides
    that it has one as `loaded`, and the clips are looked at again when it changes. */
export function usePlayInView(ref: RefObject<Element | null>, loaded: unknown = true, threshold = 0.2) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const calm = matchMedia(CALM);
    const io = new IntersectionObserver(es => {
      const on = es.some(e => e.isIntersecting);
      const clips = el instanceof HTMLVideoElement ? [el] : [...el.querySelectorAll('video')];
      for (const v of clips) on && !calm.matches && v.getAttribute('src') ? v.play().catch(() => {}) : v.pause();
    }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, loaded, threshold]);
}

/** A screen drawn with the canvas's own cards is laid out on a 1512-wide drawing. This keeps that drawing at the
    page column's scale (--k) and its board at the page's edge (--bl, as --mvEdge in theme.css), and calls `place`
    whenever the size changes, the fonts arrive, or `key` changes, so wires can be drawn from where cards really stand. */
export function useBoard(root: RefObject<HTMLElement | null>, place: () => void, key: unknown) {
  const latest = useRef(place);
  latest.current = place;
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const fit = () => {
      const vw = document.documentElement.clientWidth, edge = Math.min(Math.max(16, vw * 0.022), 32);
      const w = el.clientWidth;
      if (!w) return;                                        /* not shown at this width */
      const k = w / 1512;
      el.style.setProperty('--k', String(k));
      el.style.setProperty('--bl', ((edge - (vw - w) / 2) / k).toFixed(2) + 'px');
      latest.current();
    };
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    addEventListener('resize', fit);
    addEventListener('load', fit);
    document.fonts?.ready.then(fit);
    fit();
    return () => { ro.disconnect(); removeEventListener('resize', fit); removeEventListener('load', fit); };
  }, [root]);
  useLayoutEffect(() => { latest.current(); }, [key]);
}
