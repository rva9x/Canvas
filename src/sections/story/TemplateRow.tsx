/* After "Who are you creating for?": the templates to start from, on a ring that turns, and the way to the whole
   library. The card at the front faces the visitor: it plays its clip and carries its views and "use this template".
   The others stand round the ring to both sides, turned away and paler the further round they are; they are pictures
   only, and a press on one brings it to the front. The ring moves on by itself every few seconds; it can be pushed
   with two fingers, dragged, stepped with the arrow keys or sent to a card with the dots; the round button stops it.
   The scroll engine does the actions: inside data-template-shelf it plays a cover (data-preview-id) and takes a
   template to the canvas (data-template-id); '2mv-library' opens the library.
   PLACEHOLDER: the rows of templateLibrary, with its sample view counts. Styles: public/styles/story.css. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Arrow, PauseGlyph, Play } from '../../components/icons';
import { Img } from '../../components/parts';
import { templateLibrary } from '../../data/site';
import { files } from '../../media';
import { originalCount } from '../tour/TemplatePicks';

const N = templateLibrary.length;
/* the angle from one card to the next, seen from the ring's axis */
const STEP = 18 * Math.PI / 180;
/* so many places from the front a card has gone round the back: it is not drawn */
const BACK = 2.9;

const mod = (v: number, n: number) => ((v % n) + n) % n;
/** the short way round a ring of n: −n/2 … n/2 */
const turn = (d: number, n: number) => mod(d + n / 2, n) - n / 2;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const inOut = (k: number) => (k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
/** how much of a card is there, so many places from the front: a little paler at two, gone on its way round the back */
const there = (a: number) => {
  if (a <= 1) return 1;
  if (a <= 2) return 1 - .14 * (a - 1);
  const k = clamp((BACK - a) / (BACK - 2), 0, 1);
  return .86 * k * k * (3 - 2 * k);
};

type Drive = { go(card: number): void; step(by: number, auto?: boolean): void; play(on: boolean): void };

function useRing() {
  const root = useRef<HTMLElement>(null);
  const drive = useRef<Drive | null>(null);
  const [at, setAt] = useState(0);                              /* the template at the front */
  const [playing, setPlaying] = useState(() => !matchMedia('(prefers-reduced-motion:reduce)').matches);

  useLayoutEffect(() => {
    const el = root.current!, track = el.querySelector<HTMLElement>('.stTplTrack')!;
    const cards = [...track.children] as HTMLElement[];
    const calm = matchMedia('(prefers-reduced-motion:reduce)');
    /* pos: which card is at the front, in cards (any number: the ring has no end); vel: cards a second */
    let pos = calm.matches ? 0 : -1, vel = 0, shown = -1;
    let pitch = 1, radius = 1;
    let aim: number | null = null, glide: { from: number; t0: number } | null = null;
    let frame = 0, last = 0;
    const hid = cards.map(() => false);

    /* Each card stands on the ring, facing out. Its buttons are there only at the front. */
    const draw = () => {
      for (let i = 0; i < N; i++) {
        const d = turn(i - pos, N), a = Math.abs(d), card = cards[i], gone = a > BACK;
        if (gone !== hid[i]) card.style.visibility = (hid[i] = gone) ? 'hidden' : '';
        if (gone) continue;
        const th = d * STEP;
        card.style.transform = `translate3d(${(radius * Math.sin(th)).toFixed(2)}px,0,${(radius * (Math.cos(th) - 1)).toFixed(2)}px) rotateY(${th.toFixed(4)}rad)`;
        card.style.opacity = there(a).toFixed(3);
        card.style.zIndex = String(N - Math.round(a));
        card.style.setProperty('--near', clamp(1 - a * 2.2, 0, 1).toFixed(3));
      }
      const now = mod(Math.round(pos), N);
      if (now !== shown) {
        cards[shown]?.classList.remove('mid');
        cards[now].classList.add('mid');
        setAt(shown = now);
      }
    };
    const measure = () => {
      pitch = cards[0].offsetWidth + (parseFloat(getComputedStyle(track).columnGap) || 0);
      radius = pitch / STEP;
      draw();
    };

    /* the clip of the card at the front: one player, moved from card to card; the cover shows until it runs */
    let seen = false, wish = true, reel = 0;
    const film = document.createElement('video');
    film.muted = film.loop = film.playsInline = true;
    film.preload = 'auto';
    film.className = 'stTplFilm';
    film.setAttribute('aria-hidden', 'true');
    const lit = () => film.classList.add('on');
    film.addEventListener('playing', lit);
    const cut = () => { clearTimeout(reel); film.classList.remove('on'); if (film.isConnected) film.pause(); };
    const roll = () => {
      clearTimeout(reel);
      reel = window.setTimeout(() => {
        if (aim !== null || held?.on || !seen || !wish || calm.matches) return;
        const cover = cards[shown].firstElementChild!, src = files['clip' + templateLibrary[shown][0]];
        if (film.parentElement !== cover) cover.insertBefore(film, cover.lastElementChild);
        if (film.getAttribute('src') !== src) film.src = src;
        film.play().catch(() => {});
      }, 260);
    };

    const arrive = () => { pos = mod(aim!, N); vel = 0; aim = glide = null; roll(); };
    const tick = (t: number) => {
      const dt = clamp((t - last) / 1000, 0, .034);
      last = t;
      if (aim !== null && glide) {
        const k = clamp((t - glide.t0) / 1000, 0, 1);
        pos = glide.from + (aim - glide.from) * inOut(k);
        if (k === 1) arrive();
      } else if (aim !== null) {
        /* a spring that never swings past: one exact step of it */
        const w = 11, y = pos - aim, c = vel + w * y, e = Math.exp(-w * dt);
        pos = aim + (y + c * dt) * e;
        vel = (vel - w * c * dt) * e;
        if (Math.abs(pos - aim) < .001 && Math.abs(vel) < .02) arrive();
      }
      draw();
      frame = aim === null ? 0 : requestAnimationFrame(tick);
    };
    const run = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };
    /** Sets off for a place: by itself it glides there, pushed by a hand it carries the hand's speed on. */
    const head = (to: number, auto = false) => {
      aim = to;
      if (to !== pos) cut();
      if (calm.matches) { arrive(); draw(); return; }
      glide = auto ? { from: pos, t0: performance.now() } : null;
      if (auto) vel = 0;
      run();
    };
    const near = () => Math.round(aim ?? pos);
    const bring = (card: number) => head(near() + turn(card - near(), N));
    drive.current = {
      go: bring,
      step: (by, auto) => head(near() + by, auto),
      play: on => { wish = on; if (on) roll(); else cut(); }
    };

    /* it moves on only while it is on screen and nobody has a hand on it */
    let over = false, keyed = false;
    const live = () => { el.dataset.live = seen && !over && !keyed && !held?.on && !document.hidden ? '1' : '0'; };

    /* a hand: the ring follows it, and on letting go it runs on a little and stops on a card */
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
        cut();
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
    /* the click that ends a drag is nobody's; a click on a card to the side brings it to the front */
    const click = (e: MouseEvent) => {
      const card = (e.target as Element).closest('li'), side = !!card && !card.classList.contains('mid');
      const late = performance.now() - dragged < 400;
      if (late || side) { e.preventDefault(); e.stopPropagation(); }
      if (side && !late) bring(cards.indexOf(card as HTMLElement));
    };

    /* two fingers sideways: the ring follows them and what the trackpad adds after they lift; when that has almost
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
      cut();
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
    /* tabbed to: the card comes to the front, and the ring waits there */
    const focus = () => {
      const on = document.activeElement, card = on instanceof HTMLElement && track.contains(on) && on.matches(':focus-visible') ? on.closest('li') : null;
      keyed = !!card;
      if (card) bring(cards.indexOf(card as HTMLElement));
      live();
    };
    /* a pointer on a card: it stays where it is */
    const hover = (e: PointerEvent) => { over = e.pointerType === 'mouse' && !!(e.target as Element).closest('li'); live(); };
    const leave = () => { over = false; live(); };

    const size = new ResizeObserver(measure);
    size.observe(track);
    let met = false;
    const sight = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      live();
      if (!seen) cut();
      else if (!met && aim === null && !held && pos === -1) head(0, true);      /* first seen: it turns into place */
      else if (aim === null) roll();
      met ||= seen;
    }, { threshold: .35 });
    sight.observe(track);
    track.addEventListener('pointerdown', down);
    track.addEventListener('click', click, true);
    track.addEventListener('wheel', wheel, { passive: false });
    track.addEventListener('pointerover', hover);
    track.addEventListener('pointerleave', leave);
    el.addEventListener('keydown', key);
    el.addEventListener('focusin', focus);
    el.addEventListener('focusout', focus);
    document.addEventListener('visibilitychange', live);
    measure();
    live();
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(rest);
      clearTimeout(reel);
      size.disconnect();
      sight.disconnect();
      film.removeEventListener('playing', lit);
      film.pause();
      film.remove();
      track.removeEventListener('pointerdown', down);
      track.removeEventListener('click', click, true);
      track.removeEventListener('wheel', wheel);
      track.removeEventListener('pointerover', hover);
      track.removeEventListener('pointerleave', leave);
      el.removeEventListener('keydown', key);
      el.removeEventListener('focusin', focus);
      el.removeEventListener('focusout', focus);
      document.removeEventListener('visibilitychange', live);
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', up);
      removeEventListener('pointercancel', up);
      cards[shown]?.classList.remove('mid');
      drive.current = null;
    };
  }, []);
  /* the round button stops the clip as well as the ring */
  useEffect(() => drive.current?.play(playing), [playing]);

  return { root, drive, at, playing, setPlaying };
}

export default function TemplateRow() {
  const { root, drive, at, playing, setPlaying } = useRing();
  return (
    <section ref={root} className="stTpl" aria-labelledby="stTplTitle" data-template-shelf="" data-play={playing}>
      <h2 id="stTplTitle">Start from a viral template.</h2>
      <ul className="stTplTrack">
        {templateLibrary.map(([id, title]) => {
          const { value, demo } = originalCount(id);
          return (
            <li key={id}>
              <button type="button" className="stTplCover" data-preview-id={id} aria-haspopup="dialog" aria-label={`Play ${title}, ${value} ${demo ? 'sample' : 'original'} views`}>
                <Img name={'cover' + id} />
                <span className="stTplPlay"><Play /></span>
              </button>
              <span className="stTplViews" aria-hidden="true"><Play />{value} views</span>
              <button type="button" className="go small" data-template-id={id} aria-label={'Use this template · ' + title}>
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
        <button type="button" className="stTplPause" aria-label={playing ? 'Pause the templates' : 'Play the templates'} onClick={() => setPlaying(on => !on)}>
          {playing ? <PauseGlyph /> : <Play />}
        </button>
      </div>
      <button type="button" className="go" aria-haspopup="dialog" onClick={() => document.dispatchEvent(new Event('2mv-library'))}>
        view more templates<i><Arrow /></i>
      </button>
    </section>
  );
}
