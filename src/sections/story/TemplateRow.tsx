/* After "Who are you creating for?": the templates to start from, each with its views and "use this template",
   and the way to the whole library. The row is a ring that turns: it runs from one side of the window to the other,
   the card in the middle is the largest, and it moves on by itself every few seconds. It can be pushed with two
   fingers, dragged, stepped with the arrow keys or sent to a card with the dots; the round button stops it.
   The scroll engine does the actions: inside data-template-shelf it plays a cover (data-preview-id) and takes a
   template to the canvas (data-template-id); '2mv-library' opens the library.
   PLACEHOLDER: the rows of templateLibrary, with its sample view counts. Styles: public/styles/story.css. */
import { useLayoutEffect, useRef, useState } from 'react';
import { Arrow, PauseGlyph, Play } from '../../components/icons';
import { Img } from '../../components/parts';
import { templateLibrary } from '../../data/site';
import { originalCount } from '../tour/TemplatePicks';

const N = templateLibrary.length;
/* the cards are drawn twice, so that the ring is longer than any window; only the first set is read out and tabbed to */
const TOTAL = N * 2;
/* how large a card beside the middle one is */
const SIDE = .9;

const mod = (v: number, n: number) => ((v % n) + n) % n;
/** the short way round a ring of n: −n/2 … n/2 */
const turn = (d: number, n: number) => mod(d + n / 2, n) - n / 2;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const inOut = (k: number) => (k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);

type Drive = { go(card: number): void; step(by: number, auto?: boolean): void };

function useRing() {
  const root = useRef<HTMLElement>(null);
  const drive = useRef<Drive | null>(null);
  const [at, setAt] = useState(0);                              /* the template in the middle */
  const [playing, setPlaying] = useState(() => !matchMedia('(prefers-reduced-motion:reduce)').matches);

  useLayoutEffect(() => {
    const el = root.current!, track = el.querySelector<HTMLElement>('.stTplTrack')!;
    const cards = [...track.children] as HTMLElement[];
    const calm = matchMedia('(prefers-reduced-motion:reduce)');
    /* pos: which card is in the middle, in cards (any number: the ring has no end); vel: cards a second */
    let pos = 0, vel = 0, shown = 0;
    let width = 0, pitch = 1, extra = 0;
    let aim: number | null = null, glide: { from: number; t0: number } | null = null;
    let frame = 0, last = 0;

    /* A side card is SIDE of the middle one. Every gap stays the same while a card grows on its way through the
       middle: the cards on both sides are pushed out by half of what it gains. */
    const draw = (still: boolean) => {
      const dpr = still ? devicePixelRatio || 1 : 0;
      for (let i = 0; i < TOTAL; i++) {
        const d = turn(i - pos, TOTAL), a = Math.min(1, Math.abs(d));
        let x = d * pitch + Math.sign(d) * a * extra;
        if (dpr) x = Math.round(x * dpr) / dpr;
        cards[i].style.transform = `translate3d(${x.toFixed(2)}px,0,0) scale(${(SIDE + (1 - SIDE) * (1 - a)).toFixed(4)})`;
      }
      const now = mod(Math.round(pos), N);
      if (now !== shown) setAt(shown = now);
    };
    const measure = () => {
      width = cards[0].offsetWidth;
      pitch = width * SIDE + (parseFloat(getComputedStyle(track).columnGap) || 0);
      extra = width * (1 - SIDE) / 2;
      draw(aim === null);
    };
    const arrive = () => { pos = mod(aim!, TOTAL); vel = 0; aim = glide = null; };
    const tick = (t: number) => {
      const dt = clamp((t - last) / 1000, 0, .034);
      last = t;
      if (aim !== null && glide) {
        const k = clamp((t - glide.t0) / 950, 0, 1);
        pos = glide.from + (aim - glide.from) * inOut(k);
        if (k === 1) arrive();
      } else if (aim !== null) {
        /* a spring that never swings past: one exact step of it */
        const w = 11, y = pos - aim, c = vel + w * y, e = Math.exp(-w * dt);
        pos = aim + (y + c * dt) * e;
        vel = (vel - w * c * dt) * e;
        if (Math.abs(pos - aim) < .001 && Math.abs(vel) < .02) arrive();
      }
      draw(aim === null && !held?.on);
      frame = aim === null ? 0 : requestAnimationFrame(tick);
    };
    const run = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };
    /** Sets off for a place: by itself it glides there, pushed by a hand it carries the hand's speed on. */
    const head = (to: number, auto = false) => {
      aim = to;
      if (calm.matches) { arrive(); draw(true); return; }
      glide = auto ? { from: pos, t0: performance.now() } : null;
      if (auto) vel = 0;
      run();
    };
    const near = () => Math.round(aim ?? pos);
    drive.current = {
      go: card => head(near() + turn(card - near(), N)),
      step: (by, auto) => head(near() + by, auto)
    };

    /* it moves on only while it is on screen and nobody has a hand on it */
    let seen = false, over = false, keyed = false;
    const live = () => { el.dataset.live = seen && !over && !keyed && !held?.on && !document.hidden ? '1' : '0'; };

    /* a hand: the card under it follows it, and on letting go the row runs on a little and stops on a card */
    let held: { id: number; x: number; pos: number; from: number; on: boolean; trail: [number, number][] } | null = null;
    let dragged = -1e9;
    const move = (e: PointerEvent) => {
      if (!held || e.pointerId !== held.id) return;
      if (!held.on) {
        if (Math.abs(e.clientX - held.x) < 6) return;
        held.on = true;
        held.x = e.clientX;
        held.pos = pos;
        track.setPointerCapture(e.pointerId);
        el.classList.add('drag');
        live();
      }
      pos = held.pos - (e.clientX - held.x) / pitch;
      held.trail.push([e.timeStamp, pos]);
      while (e.timeStamp - held.trail[0][0] > 90) held.trail.shift();
      run();
    };
    const up = (e: PointerEvent) => {
      if (!held || e.pointerId !== held.id) return;
      const h = held;
      held = null;
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', up);
      removeEventListener('pointercancel', up);
      if (!h.on) { if (aim === null && pos !== Math.round(pos)) head(Math.round(pos)); return; }
      el.classList.remove('drag');
      dragged = performance.now();
      const [t0, p0] = h.trail[0], [t1, p1] = h.trail[h.trail.length - 1];
      const v = e.type === 'pointerup' && t1 - t0 > 8 && e.timeStamp - t1 < 80 ? clamp((p1 - p0) / (t1 - t0) * 1000, -16, 16) : 0;
      let to = Math.round(pos + v * .2);
      if (to === Math.round(h.from) && Math.abs(v) > 1) to += Math.sign(v);
      vel = v;
      head(to);
      live();
    };
    const down = (e: PointerEvent) => {
      if (held || (e.pointerType === 'mouse' && e.button)) return;
      held = { id: e.pointerId, x: e.clientX, pos, from: near(), on: false, trail: [[e.timeStamp, pos]] };
      aim = glide = null;                                        /* caught in flight */
      vel = 0;
      addEventListener('pointermove', move);
      addEventListener('pointerup', up);
      addEventListener('pointercancel', up);
    };
    /* the click that ends a drag is nobody's */
    const click = (e: MouseEvent) => {
      if (performance.now() - dragged < 400) { e.preventDefault(); e.stopPropagation(); }
    };

    /* two fingers sideways: the row follows them and what the trackpad adds after they lift; when that has almost
       run out, it settles on the nearest card. A push up or down is the page's. */
    let axis = '', wheelAt = -1e9, tail = false, before = 0, peak = 0, falls = 0, rest = 0, pace = 0;
    const settle = () => {
      tail = true;
      vel = clamp(pace, -5, 5);
      head(Math.round(pos + clamp(pace * .1, -.35, .35)));
    };
    const wheel = (e: WheelEvent) => {
      const gap = e.timeStamp - wheelAt, ax = Math.abs(e.deltaX), ay = Math.abs(e.deltaY);
      wheelAt = e.timeStamp;
      if (gap > 160) { axis = ''; tail = false; before = peak = falls = pace = 0; }
      if (!axis) { if (!ax && !ay) return; axis = ax > ay ? 'x' : 'y'; }
      if (axis !== 'x' || e.ctrlKey) return;
      if (e.cancelable) e.preventDefault();
      const was = before;
      before = ax;
      peak = Math.max(peak, ax);
      falls = ax <= was ? falls + 1 : 0;
      if (tail) { if (ax < 6 && ax < was + 1.2) return; tail = false; }      /* still the last push dying away */
      const by = e.deltaX * (e.deltaMode === 1 ? 18 : 1) / pitch;
      aim = glide = null;
      pos += by;
      pace = gap > 0 && gap < 60 ? pace * .5 + by / gap * 500 : 0;
      clearTimeout(rest);
      if (peak >= 8 && falls >= 3 && ax < 2) settle();          /* a slow hand never had that speed: it is left to stop */
      else { rest = window.setTimeout(settle, 80); run(); }
    };

    const key = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      drive.current!.step(e.key === 'ArrowLeft' ? -1 : 1);
    };
    /* tabbed to: the card comes to the middle, and the row waits there */
    const focus = () => {
      const on = document.activeElement, card = on instanceof HTMLElement && track.contains(on) && on.matches(':focus-visible') ? on.closest('li') : null;
      keyed = !!card;
      if (card) head(near() + turn(cards.indexOf(card as HTMLElement) - near(), TOTAL));
      live();
    };
    const enter = (e: PointerEvent) => { if (e.pointerType === 'mouse') { over = true; live(); } };
    const leave = () => { over = false; live(); };
    /* a focused card may not scroll the row sideways under the cards */
    const pinned = () => { track.scrollLeft = 0; };

    const size = new ResizeObserver(measure);
    size.observe(track);
    const sight = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; live(); }, { threshold: .35 });
    sight.observe(track);
    track.addEventListener('pointerdown', down);
    track.addEventListener('click', click, true);
    track.addEventListener('wheel', wheel, { passive: false });
    track.addEventListener('pointerenter', enter);
    track.addEventListener('pointerleave', leave);
    track.addEventListener('scroll', pinned);
    el.addEventListener('keydown', key);
    el.addEventListener('focusin', focus);
    el.addEventListener('focusout', focus);
    document.addEventListener('visibilitychange', live);
    measure();
    live();
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(rest);
      size.disconnect();
      sight.disconnect();
      track.removeEventListener('pointerdown', down);
      track.removeEventListener('click', click, true);
      track.removeEventListener('wheel', wheel);
      track.removeEventListener('pointerenter', enter);
      track.removeEventListener('pointerleave', leave);
      track.removeEventListener('scroll', pinned);
      el.removeEventListener('keydown', key);
      el.removeEventListener('focusin', focus);
      el.removeEventListener('focusout', focus);
      document.removeEventListener('visibilitychange', live);
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', up);
      removeEventListener('pointercancel', up);
      drive.current = null;
    };
  }, []);

  return { root, drive, at, playing, setPlaying };
}

export default function TemplateRow() {
  const { root, drive, at, playing, setPlaying } = useRing();
  return (
    <section ref={root} className="stTpl" aria-labelledby="stTplTitle" data-template-shelf="" data-play={playing}>
      <h2 id="stTplTitle">Start from a viral template.</h2>
      <ul className="stTplTrack">
        {Array.from({ length: TOTAL }, (_, i) => {
          const [id, title] = templateLibrary[i % N], tab = i < N ? undefined : -1;
          const { value, demo } = originalCount(id);
          return (
            <li key={i} aria-hidden={i < N ? undefined : true}>
              <button type="button" className="stTplCover" tabIndex={tab} data-preview-id={id} aria-haspopup="dialog" aria-label={`Play ${title}, ${value} ${demo ? 'sample' : 'original'} views`}>
                <Img name={'cover' + id} />
                <span className="stTplPlay"><Play /></span>
              </button>
              <span className="stTplViews" aria-hidden="true"><Play />{value} views</span>
              <button type="button" className="go small" tabIndex={tab} data-template-id={id} aria-label={'Use this template · ' + title}>
                use this template<i><Arrow /></i>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="stTplNav">
        <div className="stTplDots" role="group" aria-label="Templates">
          {templateLibrary.map(([id, title], i) => (
            <button key={id} type="button" aria-label={title} aria-current={i === at ? 'true' : undefined} onClick={() => drive.current?.go(i)}>
              <span>{i === at && <i onAnimationEnd={() => drive.current?.step(1, true)} />}</span>
            </button>
          ))}
        </div>
        <button type="button" className="stTplPause" aria-label={playing ? 'Pause the row' : 'Play the row'} onClick={() => setPlaying(on => !on)}>
          {playing ? <PauseGlyph /> : <Play />}
        </button>
      </div>
      <button type="button" className="go" aria-haspopup="dialog" onClick={() => document.dispatchEvent(new Event('2mv-library'))}>
        view more templates<i><Arrow /></i>
      </button>
    </section>
  );
}
