/* The wall of clips on the round table, which goes on down to the next screen with the crew (story/Story.tsx): the wall of
   the site's own home page ("watch real videos", SCAN_COLUMNS in 2mv-landing-page), with its clips in its order, small and
   close, a few of them playing under the lime light that reads them. Each lane repeats twice for seamless scrolling.
   On the first table it grows out of the map's three platform logos (Birth): each logo grows into a large upright post that
   plays; the three lie down on the table, in the middle of their lanes, and the others spread from them.
   Also here: what TikTok writes over a post, for the posts of the research room. */
import { M } from '../../media';
import { smooth } from './timeline';
/** What lies on the table right now, as Roundtable.tsx last drew it: how far the posts have run, how open the table is, the
    table on its stage (pixels), and what draws its wall. The next screen takes the wall and the crew from here
    (story/Story.tsx); taken: it has them, and the table leaves them alone until they are back. */
export const tableNow = { stage: null as HTMLElement | null, posts: null as HTMLElement | null, pour: null as ReturnType<typeof runToks> | null, taken: false,
  run: 0, open: 0, cx: 0, cy: 0, rx: 1, ry: 1, u: 1 };
export const WIDE = 78, HIGH = 186;                            /* the wall: how wide a post is where the table's half height is HIGH */
/* the wall lies back on the table a little: turned by LEAN degrees about the table's level middle line and seen from DEPTH
   of its units away, so its lanes close in toward the far rim */
export const LEAN = 34, DEPTH = 620;

/* the site's clips (public/media/tiles), mixed as it mixes them: one of each topic in turn. Three are left out, their
   stills show next to nothing */
const DULL = ['fitness-gen-03', 'pets-gen-03', 'pets-gen-06'];
const topic = (name: string, gen: number) => Array.from({ length: gen + 4 }, (_, i) => `${name}-${i < gen ? 'gen' : 'ref'}-${String(i < gen ? i + 1 : i - gen + 1).padStart(2, '0')}`);
const TOPICS = [topic('fitness', 10), topic('skincare', 9), topic('pets', 11)];
const TILES = Array.from({ length: 15 }, (_, i) => TOPICS.flatMap(t => t[i] ?? [])).flat().filter(n => !DULL.includes(n));
export const tile = (name: string) => `${M}tiles/clip-${name}`;
/* eleven lanes of five: the site's seven in the middle, and what is left of the clips on both sides */
const PER = 5, LANES = Array.from({ length: 11 }, (_, i) => Array.from({ length: PER }, (_, j) => TILES[(((i + 9) % 11) * PER + j) % TILES.length]));

export const ICONS = {
  like: 'M13.9 4.37C15.43 2.35 17.53 1.58 19.63 2.02c1.1.24 2.67 1.15 3.7 2.76 1.07 1.67 1.53 4.02.46 6.97-.83 2.3-2.62 4.45-4.43 6.15-1.82 1.7-3.75 3.06-5.02 3.76l-.44.24-.44-.24c-1.27-.7-3.2-2.05-5.03-3.76-1.8-1.7-3.59-3.84-4.42-6.15-1.07-2.95-.61-5.3.46-6.97C5.5 3.17 7.07 2.26 8.17 2.02c2.1-.44 4.2.33 5.73 2.35Z',
  comment: 'M21.1 17.62c2.08-2.04 3.3-4.16 3.3-6.64 0-5.01-4.7-9.08-10.5-9.08S3.4 5.97 3.4 10.98c0 5.02 4.85 8.47 10.65 8.47v1.89c0 .42.45.69.83.5 1.42-.75 4.35-2.39 6.22-4.22ZM8.8 9.76a1.48 1.48 0 0 1 1.5 1.45 1.48 1.48 0 0 1-1.5 1.46 1.48 1.48 0 0 1-1.5-1.46A1.48 1.48 0 0 1 8.8 9.76Zm6.6 1.45a1.48 1.48 0 0 0-1.5-1.45 1.48 1.48 0 0 0-1.5 1.45 1.48 1.48 0 0 0 1.5 1.46 1.48 1.48 0 0 0 1.5-1.46Zm3.6-1.45a1.48 1.48 0 0 1 1.5 1.45 1.48 1.48 0 0 1-1.5 1.46 1.48 1.48 0 0 1-1.5-1.46 1.48 1.48 0 0 1 1.5-1.45Z',
  share: 'M14.68 2.18a.99.99 0 0 0-1.68.7v4.17c-2.7.17-5.02 1.1-6.72 2.83C4.39 11.83 3.4 14.66 3.4 18.24a.99.99 0 0 0 1.68.69c1.67-1.65 3.82-2.28 5.63-2.47.9-.1 1.68-.09 2.24-.05h.05v4.52a.99.99 0 0 0 1.66.71l9.43-8.75a.99.99 0 0 0 .02-1.4l-9.43-9.3Z'
};
export const Icon = ({ d }: { d: string }) => <svg viewBox="2.9 1.4 22 21" aria-hidden="true"><path d={d} fillRule="evenodd" /></svg>;

/** Over a post of the research wall (story/kind.ts): its author, its words and its counts, as recorded. */
export function PostOverlay({ given }: { given: { img: string; by: string; says: string; tags: string; stats: [likes: string, comments: string, shares: string] } }) {
  return (
    <span className="postOverlay" aria-hidden="true">
      <span className="tkRail">
        <span className="postAvatar" style={{ backgroundImage: 'url(' + given.img + ')' }} />
        {[ICONS.like, ICONS.comment, ICONS.share].map((d, i) => <span className="tkAct" key={d}><Icon d={d} /><b>{given.stats[i]}</b></span>)}
      </span>
      <span className="tkText">
        <b style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>@{given.by}</b>
        <span className="tkCaption">{given.says} <strong>{given.tags}</strong></span>
      </span>
    </span>
  );
}

export function Toks() {
  return (
    <div className="rtToks" data-kind="wall" aria-hidden="true">
      {LANES.map((lane, i) => (
        <div className="tkLane" key={i}>
          {[...lane, ...lane].map((n, j) => <div className="tk" key={j} data-clip={n}><img src={tile(n) + '.webp'} alt="" draggable={false} /></div>)}
        </div>
      ))}
    </div>
  );
}

const mod = (v: number, n: number) => ((v % n) + n) % n;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, f: number) => a + (b - a) * f;
const WALL_GAP = 7, STEP = WIDE * 16 / 9 + WALL_GAP;

/* From the three logos to the wall, by the scroll of the last stretch (c in Roundtable.tsx).
   c: how far. gap, size: how far apart the logos stand and how large they are; peak: how wide the three get while they stand (pixels).
   soon: the map is up, the three clips may load */
export type Birth = { c: number; gap: number; size: number; peak: number; soon: boolean };
/** where a logo is now: from the table's middle (pixels), how much it has grown, and how much of it is left */
export type Mark = [x: number, y: number, grown: number, left: number];
const during = (c: number, from: number, long: number) => smooth(clamp((c - from) / long));
/* SETTLED: the three lie in their places; the lanes stand still until then. SPREAD: the first of the others comes, how much
   later the outermost, and how long each takes; WHOLE: the wall is as it always is */
export const SETTLED = .26;
const SPREAD = [.17, .13, .11], WHOLE = SPREAD[0] + SPREAD[1] + SPREAD[2];
/* where a lane starts, in units of the wall: the three in the middle with a post right on the table's middle line (skin care, fitness, a day in the snow) */
const DOWN = .16;                                              /* the three begin to lie down */
const START = LANES.map((_, i) => ({ 4: STEP, 5: STEP * 4, 6: STEP } as Record<number, number>)[i] ?? i * 131);

/* The clips that play: one each in a few lanes, as on the site. A post is taken as it comes toward the middle, plays
   once under the light, and hands over to another. Its frames are drawn on a canvas: with the clips themselves on the
   page, which run at 30 a second, Chrome drew all of the page at 30. */
type Slot = { v: HTMLVideoElement; pic: HTMLCanvasElement; pen: CanvasRenderingContext2D; at: number; post: HTMLElement | null; lane: number; n: number; next: number; first: boolean };   /* at: which picture of the clip is on the canvas, -1: none yet; first: one of the three the wall starts from */
function runScan(lanes: HTMLElement[], many: number) {
  const slots: Slot[] = Array.from({ length: Math.max(3, many) }, (_, i) => {   /* three at least: lead() */
    const v = document.createElement('video'), pic = document.createElement('canvas');
    v.muted = v.playsInline = true; v.preload = 'auto'; pic.width = 240; pic.height = 426;
    return { v, pic, pen: pic.getContext('2d')!, at: -1, post: null, lane: -1, n: -1, next: i * 450, first: false };
  });
  const free = (s: Slot, wait: number) => { s.v.pause(); s.post?.classList.remove('scan', 'live'); s.pic.remove(); s.post = null; s.lane = s.at = -1; s.first = s.v.loop = false; s.next = performance.now() + wait; };
  const stop = () => slots.forEach(s => { if (s.post) free(s, 300); });
  let put = 0;                                                 /* one new canvas a frame: the three first ones come at the same moment */
  const show = (s: Slot) => {                                  /* the picture the clip is at, onto its post */
    const { v, pic, pen } = s, at = Math.floor(v.currentTime * 20);   /* the clips have 20 pictures a second, the page up to 120 */
    if (v.readyState < 2 || at === s.at || (s.at < 0 && put)) return;
    pen.drawImage(v, 0, 0, pic.width, pic.height);
    if (s.at < 0) { put = 1; s.post!.append(pic); s.post!.style.setProperty('--long', v.duration + 's'); s.post!.classList.add(s.first ? 'live' : 'scan'); }
    s.at = at;
  };
  const take = (s: Slot, lane: number, n: number) => { s.lane = lane; s.n = n; s.post = lanes[lane].children[n] as HTMLElement; s.at = -1; s.v.src = tile(s.post.dataset.clip!) + '.mp4'; };
  /* the three the wall starts from ([lane, post]): they play over and over, without the light, while the logos grow into them */
  const lead = (three: [number, number][], go: boolean) => {
    put = 0;
    const has = (s: Slot) => three.some(([l, n]) => s.lane === l && s.n === n);
    slots.forEach(s => { if (s.post && !has(s)) free(s, 300); });
    three.forEach(([l, n]) => {
      let s = slots.find(s => s.lane === l && s.n === n);
      if (!s) { s = slots.find(s => !s.post)!; s.first = true; take(s, l, n); }
      s.first = s.v.loop = true;
      if (go && s.v.paused) s.v.play().catch(() => {}); else if (!go && !s.v.paused) s.v.pause();
      show(s);
    });
  };
  /* at: where the middle of a lane's post is, as a share of the table's half width and half height; way: where the lane goes; more: others may start */
  const turn = (at: (lane: number, n: number) => [number, number], way: (lane: number) => number, more: boolean) => {
    const now = performance.now(); put = 0;
    if (held) { held = false; slots.forEach(s => { if (s.post) s.v.play().catch(() => {}); }); }   /* back on the table: from the pictures they were held at */
    slots.forEach(s => {
      if (s.post) {
        const [x, y] = at(s.lane, s.n);
        s.v.loop = false;
        if (s.v.ended || Math.hypot(x, y) > 1.3) { free(s, 250); return; }
        show(s);
        return;
      }
      if (!more || now < s.next || slots.filter(o => o.post).length >= many) return;
      const found: [number, number][] = [];
      lanes.forEach((l, i) => {
        if (slots.some(o => o.post && Math.abs(o.lane - i) < 2)) return;
        for (let n = 0; n < l.children.length; n++) { const [x, y] = at(i, n), on = y * way(i); if (Math.abs(x) < .72 && on < .15 && on > -.7 && Math.hypot(x, y) < .8) found.push([i, n]); }
      });
      if (!found.length) { s.next = now + 300; return; }
      const [lane, n] = found[Math.floor(Math.random() * found.length)];
      take(s, lane, n);
      s.v.play().catch(() => {});
    });
  };
  /* the wall is on its way: the clips stay on their posts, at the picture they were at */
  let held = false;
  const hold = () => { if (!held) { held = true; slots.forEach(s => s.v.pause()); } };
  return { turn, stop, hold, lead, busy: () => slots.some(s => s.post) };
}

/** Scale each lane to the table and alternate its direction.
    lean: how far the wall lies back (degrees); Story stands it up again as it leaves the table.
    playing: how many of its clips play (they stop once the wall is not drawn any more).
    birth: how far it has grown out of the three logos; without it the wall has left the table, and its clips are held.
    Gives back where the logos are, until the wall is whole. */
export function runToks(root: HTMLElement, playing = 0) {
  const lanes = [...root.querySelectorAll<HTMLElement>('.tkLane')], scan = playing ? runScan(lanes, playing) : null;
  const mid = (lanes.length - 1) / 2, posts = lanes.map(l => [...l.children] as HTMLElement[]), told = new Map<HTMLElement, string>();   /* told: what a post was last given while the wall grows */
  let shown = true, idle = 0, drawn = 0;
  const rest = () => { const left = drawn + 200 - performance.now(); idle = left > 0 ? window.setTimeout(rest, left) : (scan!.stop(), 0); };   /* off the screen, nobody calls */
  [mid - 1, mid, mid + 1].forEach(i => { lanes[i].style.zIndex = '1'; });   /* while they are large, the three lie over the others */
  const give = (p: HTMLElement, transform: string, opacity = 1, clip = '', lift = 0) => {
    const key = `${transform}|${opacity}|${clip}|${lift}`;
    if (told.get(p) === key) return;
    told.set(p, key);
    p.style.visibility = opacity > 0 ? '' : 'hidden'; p.style.transform = transform; p.style.opacity = opacity < 1 ? String(opacity) : ''; p.style.clipPath = clip;
    p.style.zIndex = lift ? '1' : ''; p.style.boxShadow = lift ? `0 16em 34em -14em rgb(20 22 28/${(lift * .5).toFixed(3)})` : '';
  };
  return (run: number, open: number, cx: number, cy: number, rx: number, ry: number, u: number, lean = LEAN, birth?: Birth): Mark[] | null => {
    const open2 = open > .004;
    if (scan) { drawn = performance.now(); idle ||= window.setTimeout(rest, 200); }
    if (open2 !== shown) { shown = open2; root.style.visibility = shown ? 'visible' : 'hidden'; }
    const one = ry / HIGH, s = one / (2 * u);                 /* one: a unit of the layout, on the screen */
    const pitch = (WIDE + WALL_GAP) * one, step = STEP * one, long = step * PER;
    const ys = lanes.map((_, i) => mod(run * (24 + (i * 37) % 21) * one * (i % 2 ? -1 : 1) + START[i] * one, long));
    /* where the middle of a lane's post is on the wall, from the table's middle; and the post nearest to it, in the three middle lanes */
    const down = (i: number, n: number) => ys[i] - long * 1.5 + (n + .5) * step;
    const three = () => [mid - 1, mid, mid + 1].map((i): [number, number] => [i, clamp(Math.round((long * 1.5 - ys[i]) / step - .5), 0, PER * 2 - 1)]);
    if (!shown) {
      if (scan && birth?.soon) scan.lead(three(), false); else if (scan?.busy()) scan.stop();
      if (birth?.soon && !told.size) { const first = three(); posts.forEach((lane, i) => lane.forEach((p, n) => { if (!first.some(([l, m]) => l === i && m === n)) give(p, '', 0); })); }   /* the others wait unseen: put away while the map stands, not in the first frame of the way */
      return null;
    }
    const c = birth ? birth.c : 1, grows = c < WHOLE;
    const edge = open * (grows ? 3 - 2 * during(c, .2, .07) : 1);   /* the three reach over the table's edge while they stand */
    if (birth) root.style.clipPath = `ellipse(${rx * edge}px ${ry * edge}px at ${cx}px ${cy}px)`;   /* (on its way down Story.tsx cuts it) */
    const over = c > .08 && c < SETTLED ? '142' : '';          /* large, they stand in front of the loop's line; before that the logos are over them (both: .sy) */
    if (root.style.zIndex !== over) root.style.zIndex = over;
    if (grows) lean *= during(c, DOWN, SETTLED - DOWN);       /* the logos stand upright on the page; as posts they lie down on the table */
    /* all the lanes are on one plane through the table's middle: every lane's own place comes after the plane's turn */
    const plane = `translate(${cx}px,${cy}px)` + (lean > .01 ? ` perspective(${DEPTH * one}px) rotateX(${lean}deg)` : '');
    lanes.forEach((l, i) => { l.style.transform = `${plane} translate(${(i - mid) * pitch}px,${ys[i] - long * 1.5}px) scale(${s}) translate(-50%,0)`; });
    const flat = Math.cos(lean * Math.PI / 180), marks = grows ? grow(birth!, c, three(), down, one, s, lean) : null;
    if (!grows && told.size) {                                /* whole: what the posts were given goes, a few in each frame */
      let n = 12;
      for (const p of told.keys()) { p.style.visibility = p.style.transform = p.style.opacity = p.style.clipPath = p.style.zIndex = p.style.boxShadow = ''; told.delete(p); if (!--n) break; }
    }
    if (scan) {
      if (!birth) scan.hold();
      else if (c < SETTLED) scan.lead(three(), true);
      else scan.turn((i, n) => [(i - mid) * pitch / (rx * open), down(i, n) * flat / (ry * open)], i => i % 2 ? -1 : 1, !grows);
    }
    return marks;
  };
  /* the wall while it grows: the three first, each from its logo's place and size to its own, a square that becomes a whole post; the others after them */
  function grow({ gap, size, peak }: Birth, c: number, three: [number, number][], down: (i: number, n: number) => number, one: number, s: number, lean: number): Mark[] {
    const wide = WIDE * one, tall = wide * 16 / 9, turned = lean * Math.PI / 180;
    const comes = during(c, .012, .04), goes = during(c, .02, SETTLED - .02), opens = during(c, .035, .095), logo = 1 - during(c, .046, .03);
    const stands = during(c, .025, .115) * (1 - during(c, DOWN, SETTLED - DOWN));   /* how large they are: 1 is the peak */
    posts.forEach((lane, i) => lane.forEach((p, n) => {
      if (three.some(([l, m]) => l === i && m === n)) return;
      const x = (i - mid) * (WIDE + WALL_GAP), y = down(i, n) / one;
      const out = Math.hypot(Math.max(0, Math.abs(x) - 60) / 500, Math.max(0, Math.abs(y) * .7 - 75) / 135) > 1;   /* never on the table */
      const far = clamp(Math.hypot(Math.max(0, Math.abs(x) - WIDE), y * .9) / 360), f = out ? 0 : during(c, SPREAD[0] + SPREAD[1] * far, SPREAD[2]);
      if (!f) { give(p, '', 0); return; }
      const back = (1 - f) * .16 * one / s;
      give(p, `translate(${(-x * back).toFixed(1)}px,${(-y * back).toFixed(1)}px) scale(${(.55 + .45 * f).toFixed(3)})`, clamp(f * 3));
    }));
    return three.map(([i, n], k) => {
      const x1 = (i - mid) * (WIDE + WALL_GAP) * one, y1 = down(i, n), x = mix(mix((k - 1) * gap, x1, goes), (k - 1) * peak * 1.1, stands), y = y1 * goes * (1 - stands);
      const w = mix(mix(size * mix(.7, 1.16, comes), wide, goes), peak, stands), cut = (1 - 9 / 16) / 2 * (1 - opens) * 100;
      give(posts[i][n], `translate(${((x - x1) / s).toFixed(1)}px,${((y - y1) / s).toFixed(1)}px) scale(${(w / wide).toFixed(4)})`, comes, opens < 1 ? `inset(${cut.toFixed(2)}% 0 round ${mix(26, 9, opens).toFixed(2)}em)` : '', stands * opens);
      const deep = DEPTH * one / (DEPTH * one - y * Math.sin(turned));   /* the logo stays on its post, seen from where the wall is seen */
      return [x * deep, y * Math.cos(turned) * deep, Math.max(1, mix(1, w / size, during(c, 0, .05))), logo];
    });
  }
}
