/* The page stops at every screen (Yiru, 2026-12-29: "每一屏全展示，然后要卡一下 … 滚动停一下，然后再次滚动才会往下"):
   one push of the wheel or the trackpad goes one screen on, which then stands whole in the window; the next push goes
   on from there. What is left of a push (a trackpad runs on for a second after the fingers lift) is swallowed.
   It is done here and not with CSS scroll snapping, because half of the screens are scenes the scroll plays: the
   browser would rush through them at its own pace, and one notch of a mouse wheel would be snapped back.
   A stop is a stretch of the page, a to b, in which the window shows the same: a screen that is held (.stPin, the tour's
   pin) stands still for a while as the page moves under it. The page arrives at the near end of the stretch and leaves
   from the far one, so no push is spent on a stretch where nothing happens.
   The page moves on a spring without overshoot: it answers at once and lands softly, and a new push takes over the
   speed it has. This runs in the first of the page's frame callbacks (App.tsx puts it before the screens), so that the
   figures that fly between the screens are placed for the scroll of the very same frame.
   Not on a phone, on a touch screen or with reduced motion: there the page scrolls as ever. ?stops=0 turns it off. */
import { useLayoutEffect } from 'react';
import { calm } from '../hero/clock';
import { CREW, GO, MAP } from '../hero/Roundtable';
import { SIDE } from '../hero/roles';
import './stops.css';

const OFF = new URLSearchParams(location.search).get('stops') === '0';
/* how brisk a way is (the spring's rate, 1/s: it is there after about 7 / rate seconds). PAGE: one screen gives way
   to the next. FLY: the crew or the cut flies along. SCENE: the scroll plays the scene, the table turning into the map */
const PAGE = 7.4, FLY = 5.6, SCENE = 4.7;
/* GAP: this long without a wheel event and the next one is a new push (ms). LIGHT: a push shorter than this is a
   finger laid down, not a push (px). HOLD: whoever goes on pushing without a break stays this long on a screen (ms) */
const GAP = 200, LIGHT = 10, HOLD = 450;

/* rate: of the way that leads down to it. room: one of the tour's rooms; they slide by themselves once the scroll is
   past the line between two, so there is no way to go. tall: a part of a screen that is taller than the window */
type Stop = { a: number; b: number; rate: number; room?: boolean; tall?: Element };

const mix = (a: number, b: number, f: number) => a + (b - a) * f;

/** Every stop of the page as it is laid out now, from the top down. */
function stopsNow(): Stop[] {
  const H = innerHeight, Y = scrollY, end = document.documentElement.scrollHeight - H, list: Stop[] = [];
  const find = (s: string) => { const n = document.querySelector<HTMLElement>('.journey ' + s); return n?.offsetHeight ? n : null; };
  const topOf = (n: Element) => n.getBoundingClientRect().top + Y;

  /* the round table (Roundtable.tsx): the first screen, the map of the system, the whole crew, the introduction beside it */
  const hero = find('.hero');
  if (hero) {
    const side = innerWidth > 760 ? SIDE : 0, all = GO + MAP + CREW, at = (n: number) => (hero.offsetHeight - H) * n / (all + side);
    list.push({ a: 0, b: 0, rate: PAGE }, { a: at(GO + 1), b: at(GO + MAP - 1), rate: SCENE }, { a: at(GO + MAP + CREW * .6), b: at(all), rate: SCENE });
    if (side) list.push({ a: at(all + side * .31), b: at(all + side * .77), rate: SCENE });
  }
  /* a screen that is held while the page moves on under it */
  const held = (s: string, pin: string, rate: number) => {
    const n = find(s), p = n?.querySelector<HTMLElement>(pin);
    if (!n || !p) return;
    const top = topOf(n), foot = top + n.offsetHeight - H;
    list.push({ a: top, b: Math.max(top, foot - Math.max(0, p.offsetHeight - H)), rate });
    if (p.offsetHeight > H + 8) list.push({ a: foot, b: foot, rate: PAGE, tall: n });
  };
  /* a screen that scrolls by: what is in it stands in the middle of the window. What is taller than the window is
     shown in parts */
  const whole = (s: string, rate = PAGE) => {
    const n = find(s);
    if (!n) return;
    const css = getComputedStyle(n), over = parseFloat(css.paddingTop), under = parseFloat(css.paddingBottom);
    const top = topOf(n) + over, tall = n.offsetHeight - over - under;
    if (tall <= H) { const y = top + (tall - H) / 2; list.push({ a: y, b: y, rate }); return; }
    const from = top - Math.min(24, over), to = top + tall + Math.min(24, under) - H, parts = Math.max(1, Math.ceil((to - from) / (H * .8)));
    for (let i = 0; i <= parts; i++) { const y = mix(from, to, i / parts); list.push({ a: y, b: y, rate, tall: n }); }
  };

  held('.stCrew', '.stPin', FLY);
  const tour = find('#tour'), pin = tour?.querySelector<HTMLElement>('.tourpin');
  if (tour && pin) {
    /* where the engine goes from one room to the next (gallery() in engine/site.js) */
    const top = topOf(tour), long = tour.offsetHeight - pin.offsetHeight, line = (n: number) => top + long * (.055 + (n - .5) * .89 / 4);
    for (let n = 0; n < 5; n++) list.push({ a: n ? line(n) + 10 : top, b: n < 4 ? line(n + 1) - 10 : top + long, rate: FLY, room: true });
  }
  whole('.stFlow', FLY);
  held('.stOurs', '.stOursHold', PAGE);
  held('#audience', ':scope > div', PAGE);
  whole('.stTpl');
  whole('#pricing');
  whole('#testimonials');
  whole('#faq');
  /* the last call and the foot of the page */
  list.push({ a: end, b: end, rate: PAGE });
  return list.map(s => ({ ...s, a: Math.max(0, Math.min(end, s.a)), b: Math.max(0, Math.min(end, s.b)) }));
}

/** Whether something under the pointer scrolls by itself, and has further to go that way. */
function scrolls(from: EventTarget | null, way: number) {
  for (let n = from as Element | null; n && n !== document.documentElement && n !== document.body; n = n.parentElement) {
    if (n.scrollHeight <= n.clientHeight + 1 || !/auto|scroll/.test(getComputedStyle(n).overflowY)) continue;
    if (way > 0 ? n.scrollTop + n.clientHeight < n.scrollHeight - 1 : n.scrollTop > 0) return true;
  }
  return false;
}

export default function Stops() {
  useLayoutEffect(() => {
    if (OFF || calm() || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    const ac = new AbortController(), wide = matchMedia('(min-width:761px)');
    const story = document.querySelector<HTMLElement>('.story');
    /* the other versions of the page have other screens */
    const on = () => wide.matches && !!story?.offsetHeight && !document.querySelector('dialog[open]');

    /* the way that is being gone: y where the page is, v its speed (px/s), to where it goes, n the stop there, way up or
       down, long how far it was. until: a room slides that long. next: a push that came just before the end */
    let id = 0, last = performance.now(), moving = false, y = scrollY, v = 0, to = 0, n = 0, rate = PAGE, way = 0, long = 1, until = 0, slide = 1, next = 0, arrived = 0, set = scrollY;
    /* the stop the page stands at, and how far into its stretch: kept when the window changes its size */
    let at: { n: number; f: number } | null = null;
    const put = (to: number) => { scrollTo({ top: to, behavior: 'instant' }); set = scrollY; };
    const stand = (list: Stop[], i: number) => { const s = list[i]; at = { n: i, f: s.b > s.a ? Math.max(0, Math.min(1, (scrollY - s.a) / (s.b - s.a))) : 0 }; };
    /** how much of the way is left, 1 to 0; 0 as soon as the eye takes the screen for standing */
    const left = () => moving ? (Math.abs(to - y) < innerHeight * .012 ? 0 : Math.abs(to - y) / long) : Math.max(0, (until - performance.now()) / slide);

    const start = (goal: number, i: number, dir: number, fast: number) => {
      if (!moving) { y = set = scrollY; v = 0; }
      to = goal; n = i; way = dir; rate = fast; long = Math.max(1, Math.abs(to - y)); moving = true; next = 0; at = null;
    };
    /** one screen on, or back. false: there is none */
    const go = (dir: number) => {
      const list = stopsNow(), here = moving ? to : scrollY, near = Math.max(3, innerHeight * .012);
      const i = moving ? n : list.findIndex(s => here >= s.a - near && here <= s.b + near);
      const j = i >= 0 ? i + dir : dir > 0 ? list.findIndex(s => s.a > here) : list.filter(s => s.b < here).length - 1;
      const goal = list[j];
      if (!goal) return false;
      const from = list[i];
      if (from?.room && goal.room) {                          /* the scroll only steps over the line; the rooms slide */
        moving = false; next = 0; way = dir;
        put(dir > 0 ? goal.a : goal.b);
        slide = document.querySelector('.rail.train') ? 1350 : 420; until = performance.now() + slide * .8;
        stand(list, j);
        return true;
      }
      if (from && !left()) {                                  /* over the stretch where nothing changes */
        const edge = dir > 0 ? from.b : from.a, skip = edge - (dir > 0 ? from.a : from.b), now = moving ? y : scrollY;
        if (skip && Math.abs(edge - now) > near) { y = moving ? now + skip : edge; put(y); }
      }
      start(dir > 0 ? goal.a : goal.b, j, dir, list[dir > 0 ? j : j + 1]?.rate ?? PAGE);
      return true;
    };
    /** a push has been made. false: the page has nowhere to go that way */
    const push = (dir: number) => {
      const rest = left();
      if (!rest) return go(dir);
      if (dir !== way && moving) return go(dir);               /* turned round on the way: back to where it came from */
      if (rest < .3) next = dir;                               /* nearly there: it goes on once it has arrived */
      return true;
    };

    const frame = (now: number) => {
      id = requestAnimationFrame(frame);
      const dt = Math.min(.05, Math.max(.001, (now - last) / 1000)); last = now;
      if (moving) {
        if (Math.abs(scrollY - set) > 2) { moving = false; next = 0; rested(); return; }   /* somebody else moves the page: it is theirs */
        /* it aims a few pixels past the stop and ends on it, so that the last pixels are not crept over */
        const aim = to + Math.sign(to - y) * Math.min(6, long * .05), x = y - aim, j = v + rate * x, e = Math.exp(-rate * dt), was = y;
        y = aim + (x + j * dt) * e; v = (v - rate * j * dt) * e;
        const there = Math.abs(to - y) < .2 || (to - was) * (to - y) < 0;
        if (there) y = to;
        put(y);
        if (there) { moving = false; arrived = now; stand(stopsNow(), n); }
      }
      if (next && !left()) { const dir = next; next = 0; go(dir); }
    };

    /* the wheel. A push begins after a pause, when the hand turns round, or when the speed, which only falls while a
       trackpad runs on, rises again. speed: px/ms; peak, low: the most and then the least it was in this push; least:
       the smallest single step since then (a busy page hears several steps at once, or in a burst: only when the
       steps and the speed both grow is it a new push); used: it has moved the page; theirs: it scrolls something else */
    let heard = -1e9, axis = '', theirs = false, used = false, dir = 0, sum = 0, speed = 0, peak = 0, low = 0, least = 0, falls = false, ups = 0, kept = 0, since = 0;
    const fresh = () => { used = falls = false; sum = peak = low = ups = kept = 0; };
    const wheel = (e: WheelEvent) => {
      /* (the canvas passes on the wheel it hears, as an event of its own making: here it is heard in the frame itself) */
      if (!e.isTrusted || e.ctrlKey || e.defaultPrevented || !on()) return;
      const px = e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? innerHeight : 1, dx = Math.abs(e.deltaX * px), size = Math.abs(e.deltaY * px);
      const when = e.timeStamp + (e.view?.performance.timeOrigin ?? performance.timeOrigin), gap = when - heard;
      heard = when;
      if (gap > GAP) { fresh(); axis = ''; speed = 0; }
      if (!axis) {
        if (!dx && !size) return;
        axis = dx > size ? 'x' : 'y'; theirs = axis === 'y' && scrolls(e.target, e.deltaY);
      }
      if (axis === 'x' || theirs) return;
      if (e.cancelable) e.preventDefault();
      if (!size) return;
      if (Math.sign(e.deltaY) !== dir) { fresh(); dir = Math.sign(e.deltaY); }
      speed = gap > GAP ? size / 16 : speed + (size / Math.max(4, gap) - speed) * Math.min(1, Math.max(4, gap) / 24);
      if (used) {
        if (!falls) { peak = Math.max(peak, speed); if (speed < peak * .7) { falls = true; low = speed; least = size; } }
        else { low = Math.min(low, speed); least = Math.min(least, size); ups = speed > low * 1.8 + .35 && size > least * 1.8 + 5 ? ups + 1 : 0; if (ups > 1) fresh(); }
        /* a hand that does not let go: the screen stands for a moment, then it goes on if the push has not grown weaker */
        if (used && !left()) {
          if (!kept) { kept = speed; since = when; }
          else if (when - since > HOLD) { if (speed > kept * .8 && speed > .25) fresh(); else { kept = speed; since = when; } }
        } else kept = 0;
      }
      if (!used && (sum += size) >= LIGHT) { used = true; push(dir); }
    };
    addEventListener('wheel', wheel, { passive: false, signal: ac.signal });
    /* the canvas is a page in a frame: the wheel over it is only heard inside */
    const listen = (f: HTMLIFrameElement) => { try { if (f.contentWindow) EventTarget.prototype.addEventListener.call(f.contentWindow, 'wheel', wheel as EventListener, { passive: false, signal: ac.signal }); } catch { /* another site's page */ } };
    document.addEventListener('load', e => { if (e.target instanceof HTMLIFrameElement) listen(e.target); }, { capture: true, signal: ac.signal });
    document.querySelectorAll('iframe').forEach(listen);

    /* the keys that scroll a page, one screen each. Not while they mean something to what has the focus */
    addEventListener('keydown', e => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || !on()) return;
      const dir = e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey) ? 1 : e.key === 'ArrowUp' || e.key === 'PageUp' || e.key === ' ' ? -1 : 0;
      const t = e.target as Element;
      if (!dir || t.closest?.('input,textarea,select,[contenteditable],[role=radiogroup],[role=slider],[role=tablist]') || (e.key === ' ' && t.closest?.('a,button,summary,[role=button]')) || scrolls(t, dir)) return;
      e.preventDefault();
      if (e.repeat ? !left() && performance.now() - arrived > HOLD : true) push(dir);
    }, { signal: ac.signal });

    /* the canvas's own script puts the focus into its frame while it plays, and the keys would be lost in there */
    addEventListener('blur', () => setTimeout(() => { const f = document.activeElement; if (f instanceof HTMLIFrameElement && f.closest('.mvFrame')) { f.blur(); window.focus(); } }), { signal: ac.signal });

    /* moved by something else (the scrollbar, a link, the focus): once that has come to rest, the nearest screen is
       brought into its place. A tall screen may be left between two of its parts */
    let wait = 0, down = false;
    const rested = (soon = false) => {
      clearTimeout(wait);
      wait = window.setTimeout(() => {
        if (moving || !on()) return;
        if (down) { rested(); return; }
        const list = stopsNow(), here = scrollY, away = (s: Stop) => Math.max(0, s.a - here, here - s.b);
        const i = list.reduce((m, s, k) => (away(s) < away(list[m]) ? k : m), 0), s = list[i], far = away(s);
        if (far < 1.5) { stand(list, i); return; }
        if (s.tall && list.some(o => o !== s && o.tall === s.tall && (o.a - here) * (s.a - here) < 0)) return;
        if (soon && far > innerHeight * .1) { rested(); return; }
        const goal = here < s.a ? s.a : s.b;
        start(goal, i, Math.sign(goal - here), FLY);
      }, soon ? 0 : 380);
    };
    addEventListener('scroll', () => { if (!moving && Math.abs(scrollY - set) > 1) { at = null; rested(); } }, { passive: true, signal: ac.signal });
    addEventListener('scrollend', () => { if (!moving && Math.abs(scrollY - set) > 1) rested(true); }, { signal: ac.signal });
    addEventListener('pointerdown', () => { down = true; }, { capture: true, signal: ac.signal });
    for (const up of ['pointerup', 'pointercancel', 'blur']) addEventListener(up, () => { down = false; }, { capture: true, signal: ac.signal });

    /* another size of the window: the same screen stays in it */
    addEventListener('resize', () => {
      const spot = moving ? { n, f: 0 } : at;
      moving = false; next = 0;
      if (!spot || !on()) { rested(); return; }
      const list = stopsNow(), s = list[spot.n];
      if (s) { put(mix(s.a, s.b, spot.f)); at = spot; }
    }, { signal: ac.signal });

    id = requestAnimationFrame(frame);
    rested();
    return () => { cancelAnimationFrame(id); clearTimeout(wait); ac.abort(); };
  }, []);
  return null;
}
