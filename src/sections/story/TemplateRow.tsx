/* After "Your video, shot by shot.": the templates to start from, on a ring that turns, and the way to the whole library.
   The cards are the patterns of the pinned canvas (CanvasCard.tsx; Yiru, 2026-12-29: "就一比一去拿我的 Cloud Artifact的卡片"),
   one video each and straight in themselves. That was said of the single card, not of the ring: laid out as a flat row it
   was sent back ("我说的是单张卡片，而不是滚动方式 … 之前那个滚动的那种很好啊"). The card at the front plays its clip, and
   after a moment the beat that plays is marked in it; it is longer than the others and shows its numbers. The ring is seen
   from inside, the cards are light ("默认环幕浅色卡"): the others stand to both sides, turned towards you and nearer the
   further round they are, and leave past the edges of the window; a press on one brings it to the front. The ring moves on
   by itself every few seconds; it can be pushed with two fingers, dragged, stepped with the arrow keys or sent to a card
   with the dots; the round button stops it and the clip. That button stands right under the card at the front, and the
   dots go by on both sides of it as the cards do above: the switch is always in the middle ("你要说它居中吧，它也不居中").
   The way to the whole library, black with white words, is over the ring, at the right end of the headline's line, as Yiru
   drew it; on a phone, where there is no room for that, it comes last.
   While something is on its way, the ring itself or the page, every frame is left to that: the clip, its beats and the
   clock wait until it stands. Only the two cards that change places at the front are drawn anew on the way.
   The scroll engine does the actions: inside data-template-shelf it plays a clip (data-preview-id) and takes a template
   to the canvas (data-template-id); '2mv-library' opens the library.
   PLACEHOLDER: the rings of templateLibrary, with its sample view counts, and canvasCards.ts.
   Styles: canvas-card.css for the card, template-row.css for the ring and what is under it.
   The bird that led through the first half of the page looks out over the card at the front, above its button (Yiru, 2026-12-29,
   drawn into a picture of this screen). It ducks when the ring turns and comes up again behind the next one; how it gets
   here from the crew: ScreenLinks.tsx. Styles: template-peek.css.
   Before the page goes on down, a push of the wheel sends the cards by in one wave (Yiru, 2026-12-29: "往下滚的时候左右滚动
   一波，然后再往下滚 … 向右滚动大概几个屏幕"): all of them as pictures, more than once round; the one it lands on opens as it
   comes in. Who asks for it: Stops.tsx. */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Arrow, PauseGlyph, Play } from '../../components/icons';
import { templateLibrary } from '../../data/site';
import { files } from '../../media';
import { smooth } from '../hero/timeline';
import { originalCount } from '../tour/TemplatePicks';
import CanvasCard, { beatAt, intoOf, shareOf, type Mark } from './CanvasCard';
import { canvasTemplates } from './canvasCards';
import { BIRD } from './Decode';
import { links } from './links';
import { travelling } from './travel';
import './canvas-card.css';
import './template-row.css';
import './template-peek.css';

const N = templateLibrary.length;
/* from one card to the next round the ring; and the last place to either side where a card is drawn */
const STEP = 12 * Math.PI / 180, REACH = 4.6;
const mod = (v: number, n: number) => ((v % n) + n) % n;
/** how many places from the front something is, the shorter way round */
const placeOf = (d: number) => mod(d + N / 2, N) - N / 2;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const inOut = (k: number) => (k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
/* the dots beside the round button, in px: the first one, and from one to the next */
const DOT = [34, 15];
/* the wave: how many cards go by (about six fill a window), and in what time (ms) */
const WAVE = 13, WAVE_MS = 900 + 90 * WAVE;
/* how far it is, 0 to 1: off at once, a stretch at one speed, a long landing */
const swell = (k: number, a = .15, b = .4) => (k < a ? k / 2 - a / (2 * Math.PI) * Math.sin(Math.PI * k / a)
  : k < b ? k - a / 2
  : b - a / 2 + (k - b) / 2 + (1 - b) / (2 * Math.PI) * Math.sin(Math.PI * (k - b) / (1 - b))) / ((1 + b - a) / 2);
/* a card of the ring (the script in a card is a list too) */
const CARD = '.stTplTrack>li';
/* the card at the front is seen whole for so long; then its clip is followed, beat by beat */
const FOLLOW = 1500;

type Drive = { go(card: number): void; step(by: number, auto?: boolean): void; play(on: boolean): void; seek(share: number): void };
/** tell: the clip that is followed, and how far it is, 0 to 1; null: none is */
function useRing(tell: (now: { clip: number; share: number } | null) => void) {
  const root = useRef<HTMLElement>(null), said = useRef(tell);
  said.current = tell;
  const drive = useRef<Drive | null>(null);
  const [at, setAt] = useState(0);                              /* the template at the front */
  const [rests, setRests] = useState(0);                        /* how many times the ring has come to rest; below 0 while it moves */
  const [shut, setShut] = useState(false);                      /* a wave: none is at the front */
  const [playing, setPlaying] = useState(() => !matchMedia('(prefers-reduced-motion:reduce)').matches);

  useLayoutEffect(() => {
    const el = root.current!, track = el.querySelector<HTMLElement>('.stTplTrack')!;
    const cards = [...track.querySelectorAll<HTMLElement>(':scope>li')], dots = [...el.querySelectorAll<HTMLElement>('.stTplDot')];
    const peek = el.querySelector<HTMLElement>('.stTplPeek')!;
    const calm = matchMedia('(prefers-reduced-motion:reduce)');
    /* pos: which card is at the front, in cards (any number: the ring has no end); vel: cards a second */
    let pos = calm.matches ? 0 : -1, vel = 0, shown = -1;
    let pitch = 1;
    let aim: number | null = null, glide: { from: number; t0: number; /** a wave: the speed it began with */ v?: number } | null = null, waving = false;
    let frame = 0, last = 0;
    const drawn = cards.map(() => ({ hid: false, show: '', z: '' }));       /* what each card was given last */

    /* Each card stands in its place on the ring. */
    const draw = () => {
      dots.forEach((dot, i) => {
        const d = placeOf(i - pos), a = Math.abs(d);
        dot.style.transform = `translateX(${(Math.sign(d) * (Math.min(a, 1) * DOT[0] + Math.max(a - 1, 0) * DOT[1])).toFixed(2)}px) scale(${clamp(1.1 - a * .1, .6, 1).toFixed(3)})`;
        dot.style.opacity = (clamp(a * 2 - 1, 0, 1) * clamp((4.9 - a) / 3.4, 0, 1)).toFixed(3);
      });
      const r = pitch / STEP;
      cards.forEach((card, i) => {
        const d = placeOf(i - pos), a = Math.abs(d), th = d * STEP, was = drawn[i], gone = a > REACH;
        if (gone !== was.hid) card.style.visibility = (was.hid = gone) ? 'hidden' : '';
        if (gone) return;
        card.style.transform = `translate3d(${(r * Math.sin(th)).toFixed(2)}px,0,${(r * (1 - Math.cos(th))).toFixed(2)}px) rotateY(${(-th).toFixed(4)}rad)`;
        const show = smooth(clamp((REACH - a) / .5, 0, 1)).toFixed(3), z = String(N - Math.round(a));
        if (show !== was.show) card.style.opacity = was.show = show;
        if (z !== was.z) card.style.zIndex = was.z = z;
      });
      if (waving && Math.abs(aim! - pos) < .5) open();          /* the one it lands on opens as it comes in */
      const front = mod(Math.round(waving ? aim! : pos), N);
      if (front !== shown) {
        cards[shown]?.classList.remove('mid');
        if (!waving) cards[front].classList.add('mid');
        setAt(shown = front);
        touched = -1;
        asked = null;
        live();
      }
    };
    /** the wave is over, or a hand has caught it: there is a card at the front again */
    const open = () => { if (waving) { waving = false; setShut(false); cards[shown].classList.add('mid'); } };
    const measure = () => {
      pitch = cards[0].offsetWidth + (parseFloat(getComputedStyle(track).columnGap) || 0);
      /* --tplT: how high the card at the front is in its own pixels */
      track.style.setProperty('--k', (cards[0].offsetHeight / parseFloat(getComputedStyle(el).getPropertyValue('--tplT'))).toFixed(4));
      draw();
    };

    /* the bird behind the card at the front: up, or ducked */
    const bird = (up: boolean) => { if (peek.dataset.up !== String(up)) peek.dataset.up = String(up); };

    /* the clip of the card at the front: one player, moved from card to card; the cover shows until it runs.
       followed: the card whose clip is followed. asked: a place in the clip that was asked for while the ring moved */
    let seen = false, wish = true, reel = 0, follow = 0, followed = -1, asked: number | null = null;
    const film = document.createElement('video');
    film.muted = film.loop = film.playsInline = true;
    film.preload = 'auto';
    film.className = 'stTplFilm';
    film.setAttribute('aria-hidden', 'true');
    const lit = () => film.classList.add('on');
    const time = () => { if (followed === shown && film.duration && !travelling()) said.current({ clip: templateLibrary[shown][0], share: film.currentTime / film.duration }); };
    /* the bar of the beat fills while the clip runs, and only then */
    const fill = () => film.closest('.pnCard')?.querySelector('.pnBar')!.toggleAttribute('data-runs', !film.paused);
    film.addEventListener('playing', lit);
    film.addEventListener('playing', fill);
    film.addEventListener('pause', fill);
    film.addEventListener('timeupdate', time);
    const cut = () => { clearTimeout(reel); clearTimeout(follow); reel = 0; film.classList.remove('on'); if (film.isConnected) film.pause(); };
    const load = () => {
      const cover = cards[shown].querySelector('.pnPic img')!, src = files['clip' + templateLibrary[shown][0]];
      if (film.previousSibling !== cover) cover.after(film);
      if (film.getAttribute('src') !== src) film.src = src;
    };
    const seek = (share: number) => {
      asked = null;
      load();
      const to = () => { film.currentTime = share * film.duration + .02; if (film.paused) film.addEventListener('seeked', lit, { once: true }); };
      if (film.readyState) to(); else film.addEventListener('loadedmetadata', to, { once: true });
    };
    /* the ring sets off. The beat that is marked stays: its card is still in front, and has closed by the time it goes */
    const off = () => { cut(); bird(false); setRests(n => (n > 0 ? -n : n)); };
    /* The ring has come to rest, or something else may have changed: a moment later the bird looks out, and once the page
       stands as well the clock runs and the clip plays. Out of sight all of that goes back to where it began. */
    const later = () => {
      clearTimeout(reel);
      reel = window.setTimeout(() => {
        reel = 0;
        if (aim !== null || held?.on) return;
        if (seen) bird(true);
        if (links.crew || links.ours || travelling()) { later(); return; }
        if (!seen) { followed = -1; said.current(null); setRests(n => (n > 0 ? -n : n)); return; }
        setRests(n => (n > 0 ? n : 1 - n));
        if (followed !== shown) {
          followed = -1;
          said.current(null);
          clearTimeout(follow);
          follow = window.setTimeout(() => { followed = shown; }, FOLLOW);
        }
        if (asked !== null) seek(asked);
        if (!wish) return;
        load();
        film.play().catch(() => {});
      }, 260);
    };

    const arrive = () => { open(); pos = mod(aim!, N); vel = 0; aim = glide = null; later(); };
    const tick = (t: number) => {
      const dt = clamp((t - last) / 1000, 0, .034);
      last = t;
      if (aim !== null && glide?.v !== undefined) {
        const k = clamp((t - glide.t0) / WAVE_MS, 0, 1), was = pos;
        pos = glide.from + (aim - glide.from) * swell(k) + glide.v * WAVE_MS / 1000 * k * (1 - k) ** 3;
        if (dt) vel = (pos - was) / dt;                          /* whoever catches it has its speed */
        if (k === 1) arrive();
      } else if (aim !== null && glide) {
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
      open();
      aim = to;
      if (to !== pos) off();
      if (calm.matches) { arrive(); draw(); return; }
      glide = auto ? { from: pos, t0: performance.now() } : null;
      if (auto) vel = 0;
      run();
    };
    const near = () => Math.round(aim ?? pos);
    const wave = (dir: number) => {
      if (calm.matches || held?.on) return 0;
      const v = glide?.v === undefined ? 0 : vel;
      clearTimeout(rest);
      aim = near() + dir * WAVE;
      glide = { from: pos, t0: performance.now(), v };
      off();
      waving = true;
      setShut(true);
      cards[shown]?.classList.remove('mid');
      run();
      return WAVE_MS;
    };
    const bring = (card: number) => head(near() + placeOf(card - near()));
    drive.current = {
      go: bring,
      step: (by, auto) => head(near() + by, auto),
      play: on => { wish = on; touched = -1; live(); if (!on) film.pause(); later(); },
      /* a beat was pressed: the clip goes there; stopped, it shows the picture at that place */
      seek: share => { clearTimeout(follow); followed = shown; if (aim !== null || held?.on) asked = share; else seek(share); }
    };

    /* it moves on only while it is on screen, nobody has a hand on it and nothing lies over the page */
    let over = false, keyed = false, touched = -1;             /* touched: the card a finger has used; it stays till the ring is turned */
    const boxes = document.getElementsByTagName('dialog');
    const live = () => {
      const on = seen && !over && !keyed && touched !== shown && !held?.on && !document.hidden && ![...boxes].some(box => box.open) ? '1' : '0';
      if (el.dataset.live !== on) el.dataset.live = on;
    };

    /* a hand: the ring follows it, and on letting go it runs on a little and stops on a card */
    let held: { id: number; x: number; pos: number; from: number; on: boolean; card: number; text: boolean; trail: [number, number][] } | null = null;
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
        off();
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
      if (!h.on && e.pointerType !== 'mouse' && h.card === shown && (e.type === 'pointerup' || h.text)) { touched = shown; live(); }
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
      const on = e.target as Element;
      held = { id: e.pointerId, x: e.clientX, pos, from: near(), on: false, card: cards.indexOf(on.closest<HTMLElement>(CARD)!), text: !!on.closest('.pnPage'), trail: [[e.timeStamp, pos]] };
      open();
      aim = glide = null;                                        /* caught in flight */
      vel = 0;
      addEventListener('pointermove', move);
      addEventListener('pointerup', up);
      addEventListener('pointercancel', up);
    };
    /* the click that ends a drag is nobody's; a click on a card to the side brings it to the front,
       but its own button takes that template */
    const click = (e: MouseEvent) => {
      const on = e.target as Element, card = on.closest<HTMLElement>(CARD), side = !!card && !card.classList.contains('mid') && !on.closest('.pnUse');
      const late = performance.now() - dragged < 400;
      if (late || side) { e.preventDefault(); e.stopPropagation(); }
      if (side && !late) bring(cards.indexOf(card!));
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
      open();
      aim = glide = null;
      pos += by;
      off();
      pace = gap > 0 && gap < 60 ? pace * .5 + by / gap * 500 : 0;
      clearTimeout(rest);
      if (peak >= 8 && falls >= 3 && ax < 2) settle();          /* a slow hand never had that speed: it is left to stop */
      else { rest = window.setTimeout(() => { pace = 0; settle(); }, 80); run(); }      /* the fingers have stopped: from where it stands */
    };

    const key = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      const by = e.key === 'ArrowLeft' ? -1 : 1, on = track.contains(document.activeElement);
      drive.current!.step(by);
      /* the card it was in closes, and what is in it goes: it moves on to the next one's picture */
      if (on) cards[mod(near(), N)].querySelector<HTMLElement>('.pnPlay')!.focus({ preventScroll: true });
    };
    /* the keyboard is on a card: it is at the front, and the ring waits there */
    const focus = () => {
      const on = document.activeElement, card = on instanceof HTMLElement && track.contains(on) && on.matches(':focus-visible') ? on.closest<HTMLElement>(CARD) : null;
      keyed = !!card;
      if (card) bring(cards.indexOf(card));
      live();
    };
    /* a pointer on a card: it stays where it is */
    const hover = (e: PointerEvent) => { over = e.pointerType === 'mouse' && !!(e.target as Element).closest(CARD); live(); };
    const leave = () => { over = false; live(); };

    const size = new ResizeObserver(measure);
    size.observe(track);
    /* there: whether it is in the window. On the way to our figures and back the camera goes in on the ring, and what is
       left of it in the window says nothing: it is only noted, and the link says when to look (more than once, maybe: what
       is waiting goes on waiting) */
    let there = false, met = false;
    const look = () => {
      const news = seen !== there;
      seen = there;
      live();
      if (!seen) { touched = -1; cut(); bird(false); }
      else if (!met && aim === null && !held && pos === -1) head(0, true);      /* first seen: it turns into place */
      met ||= seen;
      if (aim === null && (news || !reel)) later();
    };
    const sight = new IntersectionObserver(([entry]) => { there = entry.isIntersecting; if (!links.ours) look(); }, { threshold: .35 });
    /* (in sight it finishes its turn, whoever takes hold of the screen) */
    links.tpl = { root: el, draw, look, ready() { if (seen) return; if (aim !== null) arrive(); else if (pos === -1) pos = 0; }, wave };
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
    /* a dialog that opens takes the focus */
    document.addEventListener('focusin', live);
    document.addEventListener('close', live, true);
    measure();
    live();
    return () => {
      links.tpl = null;
      cancelAnimationFrame(frame);
      clearTimeout(rest);
      clearTimeout(reel);
      clearTimeout(follow);
      size.disconnect();
      sight.disconnect();
      film.removeEventListener('playing', lit);
      film.removeEventListener('playing', fill);
      film.removeEventListener('pause', fill);
      film.removeEventListener('timeupdate', time);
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
      document.removeEventListener('focusin', live);
      document.removeEventListener('close', live, true);
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', up);
      removeEventListener('pointercancel', up);
      cards[shown]?.classList.remove('mid');
      drive.current = null;
    };
  }, []);
  /* the round button stops the clip as well as the ring */
  useEffect(() => drive.current?.play(playing), [playing]);

  return { root, drive, at, shut, rests, playing, setPlaying };
}

export default function TemplateRow() {
  /* (once: writing out ten counts takes a while) */
  const [cards] = useState(() => templateLibrary.map(([id, title]) => ({ id, title, item: canvasTemplates[id], ...originalCount(id) })));
  /* the beat that plays, once the clip is followed, and in which clip */
  const [mark, setMark] = useState<Mark & { clip: number } | null>(null), stop = useRef<HTMLButtonElement>(null);
  const beat = (clip: number, k: number, into: number) => setMark(m => ({ clip, k, into, n: (m?.n ?? 0) + 1 }));
  const { root, drive, at, shut, rests, playing, setPlaying } = useRing(now => {
    if (!now) { setMark(null); return; }
    const { clip, share } = now, item = canvasTemplates[clip], k = beatAt(item, share);
    if (clip !== mark?.clip || k !== mark.k) beat(clip, k, intoOf(item, k, share));
  });
  /* (always the same one: a card is only drawn again when something in it has changed) */
  const press = useCallback((clip: number, k: number) => { beat(clip, k, 0); drive.current?.seek(shareOf(canvasTemplates[clip], k)); }, []);

  return (
    <section ref={root} className="stTpl" aria-labelledby="stTplTitle" data-template-shelf="" data-play={playing}>
      <div className="stTplHead">
        <h2 id="stTplTitle">Start from a viral template.</h2>
        <button type="button" className="go" aria-haspopup="dialog" onClick={() => document.dispatchEvent(new Event('2mv-library'))}>
          view more templates<i><Arrow /></i>
        </button>
      </div>
      <ul className="stTplTrack">
        <span className="stTplPeek" aria-hidden="true"><img src={files['a' + BIRD + '0']} alt="" draggable={false} /></span>
        {cards.map(({ id, title, item, value, demo }, i) => (
          <li key={id}>
            <CanvasCard item={item} clip={id} name={title} front={i === at && !shut} views={value} sample={demo} mark={mark?.clip === id ? mark : null} onBeat={press} />
          </li>
        ))}
      </ul>
      <div className="stTplNav">
        <div className="stTplDots" role="group" aria-label="Templates">
          {cards.map(({ id, title }, i) => (
            /* the dot of the card at the front is under the round button; pressed with a key, a dot goes there, and the key's place with it */
            <button key={id} type="button" className="stTplDot" aria-label={title} aria-current={i === at ? 'true' : undefined} tabIndex={i === at ? -1 : 0} onClick={e => { drive.current?.go(i); if (!e.detail) stop.current!.focus(); }} />
          ))}
          <button ref={stop} type="button" className="stTplPause" aria-label={playing ? 'Pause the templates' : 'Play the templates'} onClick={() => setPlaying(on => !on)}>
            {/* how long the ring still waits */}
            <svg className="stTplWait" viewBox="0 0 40 40" aria-hidden="true">
              <circle key={Math.abs(rests)} cx="20" cy="20" r="18.5" pathLength="1" style={rests > 0 ? undefined : { animationPlayState: 'paused', opacity: 0 }} onAnimationEnd={() => drive.current?.step(1, true)} />
            </svg>
            {playing ? <PauseGlyph /> : <Play />}
          </button>
        </div>
      </div>
    </section>
  );
}
