/* From the canvas to our figures, one thing goes along from every screen to the next, as it does in the first half of the page (Yiru,
   2026-12-29: "这几页之间没有衔接了"; out of a playable sketch: "A + B + C + D1吧").
     A  the canvas → the crew        the five who sit on the canvas jump off it and grow, each into the photograph on their own
                                     badge; the other three are on theirs already (Yiru, 2026-12-29: "图1这里过渡到图2 自然一点，
                                     小人延续下去")
     B  the crew → the templates     the bird jumps out of his photograph, drops behind the card at the front and looks out over it
                                     (Yiru, 2026-12-29, with the bird drawn into a picture of the templates: "这两页这样过渡下来呢")
     C  the templates → our figures  the front card has a row of three figures: the camera goes in on it, and they count up
                                     to ours
   From our figures to who it is for the page just goes on (the camera went through the 0 of $0 there; Yiru, 2026-12-29:
   "这个过渡取消吧，正常切换页面").
   The things that move are the screens' own, moved away from their places and back; only the figures are set in a copy while
   they count. The scroll carries them, both ways, and Stops.tsx carries the scroll. What only comes up (a headline, the words)
   does so in its own time once the scroll has got that far (Cue).
   Where things are is looked up once, when a link takes hold, and kept as places on the page. A frame of the way only reckons
   and writes: a question to the browser between two of its writes has it lay out the whole page again.
   Not where the page scrolls by hand (a phone, a touch screen) and not with reduced motion: there the screens follow one
   another as they are. What the screens tell us: links.ts. Styles: links.css. */
import { useLayoutEffect } from 'react';
import { lies, pageExact, pageY, type Lies } from '../../engine/page';
import { calm } from '../hero/clock';
import { smooth } from '../hero/timeline';
import { links, type Hop } from './links';
import { stopsNow } from './Stops';
import './links.css';

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, f: number) => a + (b - a) * f;
const part = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
const zoom = (a: number, b: number, f: number) => a * (b / a) ** f;
const out = (v: number) => 1 - (1 - v) ** 3;
const get = (s: string, from: ParentNode = document) => from.querySelector<HTMLElement>(s);
/** a style, written only when it is another one */
const put = (n: HTMLElement, what: 'opacity' | 'visibility' | 'scale' | 'rotate' | 'translate' | 'clipPath' | 'zIndex', v: number | string) => {
  const s = typeof v === 'number' ? String(+v.toFixed(4)) : v;
  if (n.style[what] !== s) n.style[what] = s;
};

/** Something that comes up once the scroll has got that far, in its own time, and goes faster than it came. */
class Cue {
  v = 1;
  constructor(private come = .4, private go = .14) {}
  run(on: boolean, dt: number) { return this.v = clamp(this.v + (on ? dt / this.come : -dt / this.go)); }
}

type Link = {
  /** the two screens it joins, by their stops */ from: string; to: string;
  /** Takes hold, and looks up where everything stands. way: 1 the page sets out from the first of them, -1 from the second,
      where all has come up already; at: how far it is scrolled; a, b: how far at the one screen and at the other.
      false: one of the screens is not there */
  take(way: number, at: number, a: number, b: number): boolean;
  /** p: how far the page is between them; back: it is going up. At 0 and at 1 it draws what the screens have by themselves.
      true: something is still coming up there */
  run(p: number, at: number, dt: number, back: boolean): boolean;
  clear(p: number): void;
};

/* The scroll starts fast and ends slowly; whoever flies is to go at one pace, whichever way. On the way back that is the
   root of p, but for its last stretch: a root ends at full speed, and they stopped dead in their place */
const LAST = .1;
const pace = (p: number, down: boolean) => (down ? 1 - Math.sqrt(1 - p) : p < LAST ? Math.sqrt(LAST) * (1.5 * p / LAST - .5 * (p / LAST) ** 2) : Math.sqrt(p));
/** the photograph's edges close round somebody. e: how much, 0 to 1 */
const crop = (q: Hop, e: number) => {
  put(q.cut, 'rotate', e ? `${(q.lean * e).toFixed(2)}deg` : '');
  put(q.cut, 'clipPath', e && q.crop.some(Boolean) ? `inset(${q.crop.map(v => (v * e - 12 * (1 - e)).toFixed(2) + '%').join(' ')} round ${(q.round * e).toFixed(1)}px)` : '');
};
/** nothing of a way is left on them */
const free = (q: Hop) => {
  links.badges?.away(q, false); crop(q, 0);
  for (const n of [q.body, q.cut]) n.style.rotate = n.style.scale = n.style.clipPath = n.style.visibility = '';
  if (q.was) q.was.style.visibility = '';
};

/* A. Everybody who is on the canvas, one after another: on the plan, at the table or behind the card's top edge. While they are out,
   they are not there as well (flow-five.css). Those it does not show just then drop out from under the frame */
type Spot = { x: number; y: number; h: number; under: boolean; /** how much of them is behind the card they sit on, 0 to 1 */ sunk: number; /** another picture than the one on the badge */ was?: string };

function crewIn(): Link {
  const title = new Cue(.36);
  /* spots, foot: where they are on the canvas and where its frame ends, on the page. left, u: the badges' frame in the window, and one pixel of it */
  let frame: HTMLElement, pin: HTMLElement, line: HTMLElement, meet: Lies, five: Hop[] = [], spots: Spot[] = [], foot = 0, left = 0, u = 1, from = 0, down = true, away = false;
  const hide = (on: boolean) => { if (on !== away) frame.toggleAttribute('data-away', away = on); };
  /** (the canvas stands still while the page is on its way: FlowFive.tsx) */
  const seats = (at: number): Spot[] => {
    const box = frame.getBoundingClientRect(), ff = get('.ff', frame), card = ff && get('.ffCard', ff), shows = +(ff && get('.ffStage', ff)?.style.opacity || 0) > .5;
    foot = box.bottom + at;
    return five.map((q, i) => {
      const seat = shows ? get(`[data-flow-who="${q.who}"]`, ff!) : null, brain = q.who ? null : get('[data-flow-brain]', frame);
      const n = [seat, brain].find(n => n && +n.style.opacity > .5 && n.getBoundingClientRect().width >= 14), r = n?.getBoundingClientRect();
      if (!n || !r) return { x: box.left + box.width * (.36 + .07 * i), y: foot, h: box.width * .036, under: true, sunk: 0 };
      const x = r.left + r.width / 2, y = r.bottom + at, pics = n.querySelectorAll('img');
      if (n !== seat || !pics.length) return { x, y, h: r.height, under: false, sunk: 0 };
      const pic = pics[n.classList.contains('front') ? pics.length - 1 : 0], h = r.height * Math.min(1, pic.naturalHeight / pic.naturalWidth || 1);
      return { x, y, h, under: false, sunk: card && +n.style.zIndex < +getComputedStyle(card).zIndex ? clamp((r.bottom - card.getBoundingClientRect().top) / h) : 0, was: pic === pics[pics.length - 1] ? undefined : pic.src };
    });
  };
  return {
    from: '.stFlow', to: '.stMeet',
    take(way, at, a) {
      const { badges } = links, n = get('.stFlow .mvFrame');
      if (!badges || !n) return false;
      frame = n; ({ pin, five } = badges); down = way > 0; from = a;
      spots = seats(at);
      badges.measure();
      line = get('.rtLine', pin)!; meet = lies(pin.parentElement!);
      left = badges.stage.getBoundingClientRect().left; u = badges.stage.offsetWidth / 1440;
      five.forEach((q, i) => { const { was } = spots[i]; if (q.was && was && q.was.src !== was) q.was.src = was; });
      title.v = down ? 0 : 1;
      return true;
    },
    run(p, at, dt) {
      const flying = p > 0 && p < 1, { badges } = links, top = meet.top - at, t = pace(p, down);
      five.forEach((q, i) => {
        const s = spots[i], f = p === 1 ? 1 : part(t, i * .02, .8 + i * .03), out = flying && f < 1;
        if (badges!.away(q, out) && !out && p > .5 && down) badges!.hit(q);   /* in: the badge swings on its magnet */
        if (!out) return;
        const air = Math.sin(Math.PI * f), h = q.tall * u, x1 = left + q.x * u, k = zoom(s.h / h, q.k, f);
        /* they leave with the page, which goes up, and let go of it: that is the jump. The badge they come down into is still on its way up */
        const x = mix(s.x, x1, f), y = mix(s.y - at + .45 * (at - from) * part(f, 0, .3), top + q.y * u, f) - (112 + 26 * (i % 2)) * air * u;
        q.n.style.transform = `translate(${x - left}px,${y - top}px) scale(${k})`;
        q.n.style.zIndex = String(300 + i);
        /* at the table some sit with their back to us: they turn round */
        const turn = s.was ? Math.cos(Math.PI * part(f, .02, .34)) : -1, back = turn > 0;
        if (q.was) put(q.was, 'visibility', back ? 'visible' : '');
        put(q.cut, 'visibility', back ? 'hidden' : '');
        put(q.body, 'rotate', `${Math.sign(x1 - s.x) * 11 * air}deg`);
        put(q.body, 'scale', `${Math.max(.03, Math.abs(turn))} 1`);
        /* what is still behind the frame's foot, or behind the card they sit on, is not seen */
        const over = s.under ? clamp((foot - at - (y - h * k)) / (h * k)) : 0, sunk = s.sunk * (1 - part(f, 0, .12));
        put(q.body, 'clipPath', over ? `inset(${over * 100}% -20% -20%)` : sunk ? `inset(-20% -20% ${sunk * 100}%)` : '');
        crop(q, part(f, .86, 1));
      });
      hide(flying && spots.some(s => !s.under));
      put(pin, 'zIndex', flying ? 9 : '');                     /* they pass in front of the steps and the button on the frame's foot (story.css) */
      badges!.rise(p === 1 ? 1 : 1 - top / innerHeight);
      const v = title.run(p > (down ? .86 : .95), dt);
      put(line, 'opacity', smooth(v));
      return p === 1 && v < 1;
    },
    clear() { hide(false); pin.style.zIndex = line.style.opacity = ''; five.forEach(free); links.badges?.rise(1); }
  };
}

/* B. The page goes on under the bird: he is out of his photograph at once, up, and comes down behind the card that rises to meet him.
   From there on it is the bird of the templates' own screen (.stTplPeek) that looks out. ARC: how high he goes, in windows; less in a low one, or his head is out of it */
const ARC = .43;

function drop(): Link {
  const title = new Cue(.36);
  /* from, goal: where the page stands at the crew and at the templates. pin: where the badges' screen is on the page once it is held no more, and
     foot: where it ends; seat: where he comes down, x in the window and y on the page, and how tall he is there; rise: how high he goes */
  let q: Hop, root: HTMLElement, heads: HTMLElement[] = [], down = true, from = 0, goal = 0, left = 0, u = 1, pin = 0, foot = 0, rise = 0, seat = { x: 0, y: 0, h: 1 };
  return {
    from: '.stMeet', to: '.stTpl',
    take(way, at, a, b) {
      const { badges, tpl } = links, track = tpl && get('.stTplTrack', tpl.root), peek = track && get('.stTplPeek', track);
      if (!badges || !tpl || !track || !peek) return false;
      const meet = lies(badges.pin.parentElement!), box = peek.getBoundingClientRect(), h = (peek.firstElementChild as HTMLElement).offsetHeight;
      seat = { x: box.left + box.width / 2, y: track.getBoundingClientRect().top + at + h * 1.12, h };
      badges.measure();
      q = badges.bird; root = tpl.root; heads = [...root.querySelectorAll<HTMLElement>('.stTplHead>*')];
      down = way > 0; from = a; goal = b;
      left = badges.stage.getBoundingClientRect().left; u = badges.stage.offsetWidth / 1440;
      foot = meet.top + meet.high; pin = foot - badges.pin.offsetHeight;
      rise = ARC * innerHeight - Math.max(0, 760 - innerHeight) * .5;
      title.v = down ? 0 : 1;
      heads.forEach(n => { n.style.transition = 'none'; });
      if (down) { tpl.ready(); tpl.draw(); }                   /* (going back they are in sight, and may finish a turn they are in) */
      return true;
    },
    run(p, at, dt, back) {
      const flying = p > 0 && p < 1, f = part(pace(p, down), 0, .88);
      links.badges!.away(q, flying);
      if (flying) {
        const air = Math.sin(Math.PI * f), fast = Math.cos(Math.PI * f) * part(f, 0, .06);
        const x = mix(left + q.x * u, seat.x, f), y = mix(q.y * u + pin - from, seat.y - at, f) - rise * air;
        q.n.style.transform = `translate(${x - left}px,${y - (pin - at)}px) scale(${zoom(q.k, seat.h / (q.tall * u), f) * (1 + .16 * air)})`;
        put(q.n, 'zIndex', 300);
        put(q.body, 'visibility', f < 1 ? '' : 'hidden');      /* he is behind the card: he would show between two of them */
        put(q.body, 'rotate', `${-12 * fast * air}deg`);
        put(q.body, 'scale', `${1 - .05 * Math.abs(fast)} ${1 + .08 * Math.abs(fast)}`);
        crop(q, 1 - part(1 - (foot - at) / Math.min(innerHeight, foot - pin), 0, .07));
      }
      /* there is only one of him: the other screen's looks out when he is behind the card, and has ducked before he comes up */
      root.classList.toggle('alone', flying && (f < 1 || back));
      /* the headline and the button on its line stand still where they belong; they come up when he is past them */
      const v = title.run(down ? f > .85 : p > .9, dt), held = flying ? at - goal : 0;
      heads.forEach(n => { put(n, 'opacity', smooth(v)); n.style.transform = `translateY(${held - 18 * (1 - out(v))}px)`; });
      return p === 1 && v < 1;
    },
    clear() {
      free(q);
      root.classList.remove('alone');
      /* at once, or the button, which has transitions of its own, flew home across the crew's screen */
      heads.forEach(n => { n.style.opacity = n.style.transform = ''; });
      void root.offsetWidth;
      heads.forEach(n => { n.style.transition = ''; });
    }
  };
}

/* C. The figures: what a text says as a number, and a number as such a text */
const worth = (s: string) => parseFloat(s.replace(/[^\d.]/g, '')) * (/M/.test(s) ? 1e6 : /K/.test(s) ? 1e3 : 1);
const say = (n: number) => {
  const [v, unit] = n >= 1e6 ? [n / 1e6, 'M'] : n >= 1e3 ? [n / 1e3, 'K'] : [n, ''];
  return (unit && v < 10 ? v.toFixed(1) : String(Math.min(999, Math.round(v)))) + unit;
};
/* While it counts, a figure is set sign by sign, each in a slot of its own (?: a digit) that is as wide as what will stand there in the
   end. Set as one word it was wider or narrower with every number, and trembled */
const SLOTS = [...'$???.?KM+'];
/** what stands in the slots: in "12.4M" nothing, nothing, 1, 2, the point, 4, nothing, M, nothing */
const signs = (s: string) => {
  const has = (c: string) => (s.includes(c) ? c : ''), [whole, rest = ''] = s.replace(/[^\d.]/g, '').split('.');
  return [has('$'), ...whole.padStart(3).slice(-3), has('.'), rest, has('K'), has('M'), has('+')].map(c => c.trim());
};
/** where a text is; the box around it is as wide as the label under it */
const place = (n: Node) => { const r = document.createRange(); r.selectNodeContents(n); return r.getBoundingClientRect(); };
/* how close the signs stand on the card and in ours, in ems, and how wide every digit is on the card */
const CARD = -.035, OURS = -.083, DIGIT = .6;

type Row = {
  dd: HTMLElement; copy: HTMLElement; cells: HTMLElement[]; open: Cue[]; now: string[];
  /** ours: what it says and its signs; its middle in the window, and its upper edge on its screen */ last: string; end: string[]; X: number; Y: number;
  /** the one on the card: what it says, its middle on the page, its size; hop: how far it was off that (x, y, size) when it was looked up again, and
      fast: how fast it makes up for it */ first: string; x: number; y: number; size: number; hop: number[]; fast: number[];
};

function count(): Link {
  const sect = get('.stOurs'), hold = sect && get('.stOursHold', sect), ours = sect && lies(sect), names = [...hold?.querySelectorAll<HTMLElement>('h2,dt') ?? []];
  const words = new Cue(), fade = new Cue(.15, .15);
  let rows: Row[] = [], wide: Record<string, number> = {}, root: HTMLElement, parts: HTMLElement[] = [];
  /* card: the one the figures come from, and turned: where on the ring it was then; loose: it was not at rest. from: where the page stands at the
     templates; left: the edge of our screen; font: how large ours are, and small: the first one on the card, as a part of that. mid, line: what
     the camera goes in on, in the window and on the page; zoomed, lift: how far it is in, and how far that has moved the screen */
  let card: HTMLElement | null = null, turned = 0, loose = false, from = 0, left = 0, font = 1, small = 1, mid = 0, line = 0, zoomed = 1, lift = 0;
  const round = () => parseFloat(card!.style.transform.slice(12)) || 0;     /* translate3d(… */
  /** The row of figures on the card in front, where it would be if the camera had not moved. */
  const read = (at: number) => {
    const li = get('.stTplTrack>.mid', root), dds = [...li?.querySelectorAll<HTMLElement>('.pnStats dd') ?? []];
    if (!li || dds.length !== rows.length) return false;
    const drift = card ? round() - turned : 0;
    rows.forEach((r, i) => {
      const n = dds[i], b = n.getBoundingClientRect(), t = place(n.firstChild!), css = getComputedStyle(n);
      const x = mid + (t.left + t.width / 2 - mid) / zoomed, y = line + (b.top + b.height / 2 - (line - at + lift)) / zoomed;
      const size = b.height / zoomed * parseFloat(css.fontSize) / parseFloat(css.lineHeight);   /* (the card is zoomed: its type is as large as its line says) */
      if (card) [r.x + drift - x, r.y - y, r.size - size].forEach((d, k) => { r.hop[k] += d; });
      Object.assign(r, { first: n.textContent!, x, y, size });
    });
    card = li; turned = round();
    const front = li.firstElementChild as HTMLElement;
    loose = turned !== 0 || front.dataset.front !== 'true' || front.getAnimations().length > 0;
    return true;
  };
  return {
    from: '.stTpl', to: '.stOurs',
    take(way, at, a) {
      const { tpl } = links;
      if (!tpl || !hold) return false;
      root = tpl.root; parts = [...root.children] as HTMLElement[];
      if (way < 0) { tpl.ready(); tpl.draw(); }                /* from below: the ring may not have turned into its place yet */
      hold.getAnimations({ subtree: true }).forEach(n => n.finish());
      rows = [...hold.querySelectorAll<HTMLElement>('dd')].map(dd => {
        const copy = document.createElement('span'), last = dd.textContent!, cells = SLOTS.map(c => { const n = document.createElement('i'); n.textContent = c; copy.append(n); return n; });
        copy.className = 'stCount'; copy.setAttribute('aria-hidden', 'true'); dd.append(copy);
        return { dd, copy, cells, open: SLOTS.map(() => new Cue(.12, .12)), now: SLOTS.map(() => ''), last, end: signs(last), X: 0, Y: 0, first: '', x: 0, y: 0, size: 0, hop: [0, 0, 0], fast: [0, 0, 0] };
      });
      const { cells, dd } = rows[0], box = hold.getBoundingClientRect(), one = document.createRange(), digits = cells[1];
      digits.textContent = '0123456789';
      font = parseFloat(getComputedStyle(dd).fontSize); left = box.left; mid = innerWidth / 2; from = a;
      wide = Object.fromEntries(cells.map((n, i) => [SLOTS[i], n.getBoundingClientRect().width]));
      for (let i = 0; i < 10; i++) { one.setStart(digits.firstChild!, i); one.setEnd(digits.firstChild!, i + 1); wide[i] = one.getBoundingClientRect().width; }
      rows.forEach(r => { const t = place(r.dd.firstChild!); r.X = t.left + t.width / 2; r.Y = Math.round(r.dd.getBoundingClientRect().top - box.top); });
      const lie = parts.map(n => n.getBoundingClientRect());
      card = null; line = lift = 0; zoomed = 1;
      if (!read(at)) { rows.forEach(r => r.copy.remove()); return false; }
      line = rows[0].y; small = rows[0].size / font;
      words.v = way < 0 ? 1 : 0; fade.v = way < 0 ? 1 : +getComputedStyle(get('.pnFold', card!)!).opacity;
      rows.forEach(r => { const now = signs(way < 0 ? r.last : r.first); r.open.forEach((c, i) => { c.v = now[i] ? 1 : 0; }); r.dd.style.visibility = 'hidden'; });
      parts.forEach((n, i) => { n.style.transformOrigin = `${mid - lie[i].left}px ${line - at - lie[i].top}px`; });
      hold.style.willChange = 'transform'; root.classList.add('counts');
      return true;
    },
    run(p, at, dt, back) {
      if (loose && back) read(at);                             /* the ring or the card was still on the move: where the figures go back to only shows now */
      if (back && p < .1) links.tpl?.look();                   /* the camera is all but home: the bird may look out again */
      const start = p ? from : at, drift = loose ? round() - turned : 0, seen = p < .7;   /* the page is held: the camera goes in where the row was */
      const grown = zoom(1, 1 / small, p), off = smooth(part(p, .12, 1)), gap = mix(CARD, OURS, p) * font, shown = fade.run(true, dt), v = words.run(p > .84, dt);
      let more = p ? v < 1 : loose;
      hold!.style.transform = p < 1 ? `translateY(${Math.min(0, at - ours!.top)}px)` : '';
      for (const r of rows) {
        r.hop.forEach((d, k) => { const j = r.fast[k] + 18 * d, e = Math.exp(-18 * dt); r.hop[k] = (d + j * dt) * e; r.fast[k] = (r.fast[k] - 18 * j * dt) * e; });
        const s = zoom((r.size + r.hop[2]) / font, 1, p), to = worth(r.last), f = to ? p : part(p, 0, .8);
        const now = signs(p < .015 ? r.first : f > .985 ? r.last : say(mix(worth(r.first), to, f)) + (p > .9 && r.last.endsWith('+') ? '+' : ''));
        let long = 0;
        const xs = r.cells.map((n, i) => {
          const open = smooth(r.open[i].run(!!now[i], dt)), digit = SLOTS[i] === '?';
          if (now[i] && now[i] !== r.now[i]) n.textContent = r.now[i] = now[i];
          if (open !== +!!now[i]) more = true;
          /* a digit stands in the middle of its slot */
          const room = digit ? mix(DIGIT * font, wide[r.end[i]] ?? DIGIT * font, p) : wide[SLOTS[i]], x = long + (digit ? (room - (wide[r.now[i]] ?? room)) / 2 : 0);
          long += (room + gap) * open;
          put(n, 'opacity', open);
          return x;
        });
        r.cells.forEach((n, i) => { if (r.open[i].v) n.style.transform = `translateX(${xs[i] - long / 2}px)`; });
        const x = mix(mid + (r.x + drift + r.hop[0] - mid) * grown, r.X, off), y = mix(r.y + r.hop[1] - start, r.Y + font / 2, p);
        r.copy.style.transform = `translate(${x - left}px,${y - font / 2 * s}px) scale(${s})`;
        put(r.copy, 'opacity', shown);
        if (r.hop.some(d => Math.abs(d) > .3)) more = true;
      }
      /* the screen it goes in on */
      zoomed = seen ? grown : 1; lift = seen ? mix(line - start, rows[0].Y + font / 2, p) - (line - at) : 0;
      parts.forEach(n => {
        put(n, 'visibility', seen ? '' : 'hidden'); put(n, 'opacity', 1 - smooth(part(p, .14, .62)));
        n.style.transform = seen ? `translateY(${lift}px) scale(${zoomed})` : '';
      });
      names.forEach(n => { put(n, 'opacity', smooth(v)); put(n, 'translate', v === 1 ? '' : `0px ${14 * (1 - out(v))}px`); });
      return more;
    },
    clear() {
      rows.forEach(r => { r.copy.remove(); r.dd.style.visibility = ''; });
      hold!.style.transform = hold!.style.willChange = '';
      names.forEach(n => { n.style.opacity = n.style.translate = ''; });
      parts.forEach(n => { n.style.transform = n.style.transformOrigin = n.style.opacity = n.style.visibility = ''; });
      root.classList.remove('counts');
    }
  };
}

export default function ScreenLinks() {
  useLayoutEffect(() => {
    if (calm() || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    const wide = matchMedia('(min-width:761px)'), ac = new AbortController();
    const list = [crewIn(), drop(), count()].map(link => ({ link, a: 0, b: 0, p: 0, on: false }));
    type One = typeof list[number];
    /* stood: where the page was a frame ago, and quiet: how long it has stood there. busy: the link the page is on its way in */
    let id = 0, last = performance.now(), stale = true, sized = false, first = true, stood = scrollY, quiet = 0, back = false, busy: One | null = null;
    /* where the page stands at each screen: read again when something on the page has changed its height, and only when it goes somewhere */
    const measure = () => {
      const stops = stopsNow(); stale = false;
      for (const l of list) {
        const a = stops.filter(s => s.key === l.link.from).pop(), b = stops.find(s => s.key === l.link.to);
        l.a = a && b ? a.b : 0; l.b = a && b ? b.a : 0;
      }
    };
    const ro = new ResizeObserver(() => { stale = true; });
    document.querySelectorAll('.journey main>*').forEach(n => ro.observe(n));
    addEventListener('resize', () => { stale = sized = true; }, { signal: ac.signal });

    /* the screens are told what is held */
    const tell = () => {
      const [a, b, c] = list.map(l => l.on), { badges, tpl } = links, held = b || c;
      links.crew = a || b; links.ours = c;
      badges?.pin.classList.toggle('open', links.crew);
      if (tpl && tpl.root.classList.contains('linked') !== held) { tpl.root.classList.toggle('linked', held); if (!held) tpl.look(); }
    };
    const off = (l: One) => {
      if (!l.on) return;
      if (l === busy) busy = null;
      l.on = false; tell(); l.link.clear(l.p);
    };

    const frame = (now: number) => {
      id = requestAnimationFrame(frame);
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (sized || !wide.matches) { list.forEach(off); sized = false; first = true; return; }   /* (another window: Stops.tsx puts the page where it was going) */
      const at = pageY(now), y = pageExact(now), was = stood, went = y - was, begins = went && !first;
      stood = y; first = false; quiet = went ? 0 : quiet + dt;
      if (!went && !list.some(l => l.on)) return;
      if (stale && went) measure();
      if (Math.abs(went) > .75) back = went < 0;               /* (less may only be the browser, which puts the page on a whole pixel) */
      for (const l of list) {
        /* that pixel may lie on either side of the stop: right beside it the page is there, unless it is just coming or going */
        const by = (end: number, p: number) => Math.abs(y - end) < 1.5 && (!l.on || l.p === p || quiet > .1);
        l.p = l.b <= l.a || y <= l.a || by(l.a, 0) ? 0 : y >= l.b || by(l.b, 1) ? 1 : (y - l.a) / (l.b - l.a);
      }
      /* (when a screen has changed its height nobody goes anywhere, and no link begins) */
      const next = list.find(l => l.p > 0 && l.p < 1 && (l.on || begins)) ?? null, fresh = !!next && !next.on;
      busy = next;
      if (next && fresh) { next.on = true; tell(); }
      /* what has arrived comes first: it may give back what the next one takes. It lets go when the page stands and all has come up, or
         has gone on beyond; after half a second nothing is on its way any more */
      for (const l of list) if (l.on && l !== next) {
        const more = l.link.run(l.p, at, dt, back);
        if (quiet > .5 || (!more && (quiet > .1 || next || y < l.a - 1.5 || y > l.b + 1.5))) off(l);
      }
      if (!next) return;
      if (fresh) {
        back = was > (next.a + next.b) / 2;
        if (!next.link.take(back ? -1 : 1, at, next.a, next.b)) { next.on = false; busy = null; tell(); return; }
      }
      next.link.run(next.p, at, dt, back);
    };
    id = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(id); ac.abort(); ro.disconnect(); list.forEach(off); };
  }, []);
  return null;
}
