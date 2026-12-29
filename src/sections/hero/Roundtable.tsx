/* The opening arc spins in, rises into the six-stop system map, then expands into
   the full table. The crew and the video wall continue into Story on scroll.
   Positions use the 1440 × 820 design frame. Angles start at the far middle. */
import { useLayoutEffect, useRef } from 'react';
import type { Vars } from '../../components/parts';
import { files, M } from '../../media';
import { calm } from './clock';
import { runToks, tableNow, Toks } from './toks';
import { POST, rim, runSystem, stopOf, System } from './system';
import { LINES, nameOf, ORDER, Who } from './intros';
import { back, brake, knock, smooth, track } from './timeline';
import { ON_TABLE, RING_OPEN, runNames, TableNames } from './tablenames';
import { Intro, INTRO, runIntro, SIDE } from './roles';

/* a figure: h how tall, sink how far its feet are below the rim, dir the way the frame has it face.
   a clip: which picture. at: its angle in the frame. */
type Fig = { at: number; who: number; h: number; sink: number; dir: number };
type Clip = { at: number; clip: 'kickflip' | 'sound'; sink: number };
type Piece = Fig | Clip;
const isClip = (p: Piece): p is Clip => 'clip' in p;

const RING: Piece[] = [
  { at: -51.4, who: 2, h: 172, sink: 21, dir: 2 },
  { at: -29.6, clip: 'kickflip', sink: 33 },
  { at: -14.1, who: 4, h: 151, sink: 23, dir: 1 },
  { at: 0, who: 0, h: 175, sink: -29, dir: 0 },
  { at: 13.6, who: 3, h: 168, sink: 29, dir: 2 },
  { at: 29, clip: 'sound', sink: 62 },
  { at: 51, who: 5, h: 168, sink: 31, dir: 1 },
  /* the three of the eight the frame leaves out: they wait round the bend */
  { at: 68, who: 1, h: 150, sink: 24, dir: 2 },
  { at: 86, who: 6, h: 165, sink: 26, dir: 1 },
  { at: 104, who: 7, h: 158, sink: 26, dir: 1 }
];
export const GO = 70, MAP = 80, CREW = 140;                          /* how much of the scroll each stretch has while the stage is held (svh; the hero is 100 more: hero-round.css) */
/* the introduction (roles.tsx, SIDE more of the scroll): the table moves aside for it. TO: where its middle goes in the frame, and how
   far up; SMALL: how much smaller it is there; BLOCK: where the words stand, from the frame's left, and how far under the table's middle their foot is */
const TO = [505, -21], SMALL = .82, BLOCK = [1010, INTRO === 'says' ? 83 : 107];
const LAP = 174, HOME = 3;                                    /* the ring repeats after LAP; HOME is in the middle in the frame */
/* where everybody sits round the whole table, in the order a video goes through their rooms (ORDER): two at the far
   middle, two further out beside them, one before each end and two in front, well apart on the screen from one to the
   next. The near middle stays open, and nobody turns their back. The ring of ORDER is cut where the film crew is: those two are in front */
const SEAT: Record<number, number> = { 7: -147, 1: -110, 6: -53.5, 0: -15, 2: 15, 5: 53.5, 3: 110, 4: 147 };
const FIGS = RING.filter((p): p is Fig => !isClip(p));
/* at the whole table: what a seat's angle makes of whoever sits there. out: how far from the rim (the near ones sit back a
   little), s: how large, sink: how far the feet are under the rim. fit: how much smaller the table is in a narrow window */
const seat = (b: number, fit: number) => {
  const cb = Math.cos(b * Math.PI / 180), near = (1 - cb) / 2;
  return { cb, out: 1 + (.4 + .75 * (1 - fit)) * near ** 2, s: (.64 + .2 * near) * fit ** .7, sink: cb > 0 ? 18 : 34 };
};
/* as the table turns into the loop its rim carries six dots, one for each stop of the loop (system.tsx). They share
   the rim's length out evenly at every moment: at first D0 of it apart, round P0, which puts five of them at the feet
   of those in the frame and the sixth round the bend; they spread until they are a sixth apart, round the whole rim,
   before the whole rim can be seen; and they go round with the table, TURN in all, which ends each on a stop.
   BEAD: the dot each of RING goes into, the nearest. The table's own turn after that starts where this one ends */
const BEAD = [1, 2, 2, 3, 4, 4, 5, 5, 5, 0], P0 = -.045, D0 = .09, TURN = 330;
const EASE = .07;                                              /* seconds the stage is behind the scroll */
const COUNTS: Record<Clip['clip'], [views: string, likes: string, comments: string, shares: string]> = {
  kickflip: ['8.4M', '926K', '12.6K', '58K'], sound: ['3.2M', '418K', '8.5K', '24K']
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, f: number) => a + (b - a) * f;
const wrap = (v: number, lap: number) => ((v + lap / 2) % lap + lap) % lap - lap / 2;
const rad = Math.PI / 180;
/* how large a piece is at an angle: smaller in the far middle, as in the frame */
const sizeAt = (a: number, clip: boolean) => clip ? track(Math.abs(a), [0, .745], [15, .81], [29, 1]) : track(Math.abs(a), [0, .88], [13, 1]);

function Views({ of }: { of: Clip['clip'] }) {
  const [views, likes, comments, shares] = COUNTS[of];
  return (
    <span className="rtViews">
      <span className="rtTotal"><img src={M + 'round-play.svg'} alt="" /><b data-views={views}>{views}</b> views</span>
      <span className="rtMore">
        <img src={M + 'round-likes.svg'} alt="" />{likes}<img src={M + 'round-comments.svg'} alt="" />{comments}<img src={M + 'round-shares.svg'} alt="" />{shares}
      </span>
    </span>
  );
}

function ClipCard({ of }: { of: Clip['clip'] }) {
  const [, ...acts] = COUNTS[of];
  return (
    <>
      <span className={'rtClip ' + of}>
        <img src={`${M}round-${of}.webp`} alt="" draggable={false} />
        <span className="rtActs">
          {['likes', 'comments', 'shares'].map((n, i) => <span key={n}><img src={`${M}round-${n}.svg`} alt="" />{acts[i]}</span>)}
        </span>
      </span>
      <Views of={of} />
    </>
  );
}

const face = (who: number, dir: number) => who === 2 && dir === 2 ? M + 'round-decode.webp' : files['a' + who + dir];

export default function Roundtable() {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = root.current!, hero = el.closest<HTMLElement>('.hero')!, stage = el.querySelector<HTMLElement>('.rtStage')!;
    const get = (n: string) => el.querySelector<HTMLElement>('.' + n)!, all = (n: string) => [...el.querySelectorAll<HTMLElement>('.' + n)];
    const nodes = all('rtPiece'), shadows = all('rtShadow'), top = get('rtTop'), side = get('rtSide'), ticks = get('rtTicks'), veil = get('rtShadows'), line = get('rtLine');
    const still = calm(), ac = new AbortController(), on = { signal: ac.signal }, seeds = all('rtSeed');   /* one for each piece, as they stand; then the post's */
    const parts = nodes.map((n, i) => {
      const p = RING[i];
      return { n, p, pic: n.querySelector<HTMLImageElement>('.rtFig'), pill: n.querySelector<HTMLElement>('.rtViews'), tag: isClip(p) ? null : el.querySelector<HTMLElement>(`.rtWho[data-who="${p.who}"]`), seed: seeds[i] as HTMLElement | undefined, vis: 1, landed: -9, wide: 0, girth: 1, spot: [0, 0, 1, 0], lean: 0, leanV: 0, swing: 0, swingV: 0, dir: isClip(p) ? 0 : p.dir, hop: -9, said: 0, dim: false };
    });
    parts.forEach(q => {                                        /* how wide somebody is for their height, whichever way they face */
      const pic = q.pic, size = () => { if (pic?.naturalHeight) q.girth = pic.naturalWidth / pic.naturalHeight; };
      pic?.addEventListener('load', size, on); size();
    });
    const posts = el.querySelector<HTMLElement>('.rtToks')!, toks = runToks(posts);
    const names = ON_TABLE ? runNames(el.querySelector<SVGSVGElement>('.rtNames')!) : null;
    /* the introduction beside the table. zoom: how much smaller the stage is drawn right now; moved: how it is moved; cast: who is being
       introduced; heads: the top of everybody's head on the stage, as last drawn */
    const meet = runIntro(el), heads: Record<number, [number, number]> = {};
    let zoom = 1, pinW = 1, moved = '', cast: readonly number[] = [];
    const map = el.querySelector<HTMLElement>('.sy'), sys = map && runSystem(map), mail = el.querySelector<HTMLElement>('.rtSeed.post'), copy = hero.querySelector<HTMLElement>('.copy');
    let ran = 0, long = 1, lineH = 0, seenAt = 0;                                    /* how far the clips have run; how long the first screen is */
    let pinH = 1, label = 48, noteH = 26, stageW = 1, winW = innerWidth, first = true, lastY = scrollY, sy = scrollY, wasRound = false;   /* the held window; what a stop's name and the map's caption take */
    let showT = 0; const opens = scrollY < 8;
    /* the introductions */
    let speaks = -1, since0 = 0, asked = -1;
    const left = (who: number) => parts.find(q => !isClip(q.p) && q.p.who === who)?.pic!.dataset.gone === '1';   /* the bird has gone on to the next screen */
    stage.addEventListener('pointerover', e => { asked = +((e.target as Element).closest<HTMLElement>('.rtPiece[data-who]')?.dataset.who ?? -1); }, on);
    stage.addEventListener('pointerleave', () => { asked = -1; }, on);
    let id = 0, u = 1, last = performance.now(), t = 0, was = 0, seen = true;

    const measure = () => { long = hero.offsetHeight; stageW = stage.offsetWidth; winW = innerWidth; u = stage.getBoundingClientRect().width / zoom / 1440; lineH = line.offsetHeight; pinH = el.offsetHeight; pinW = el.offsetWidth; if (sys) [label, noteH] = sys.sizes(); meet?.sizes(); };
    const ro = new ResizeObserver(measure);
    ro.observe(stage); ro.observe(hero); measure();
    /* a plate at its spot (side: which of its edges is there, 0 its middle), inside the window and on whole pixels, so that its letters stay sharp; also while it opens */
    const hang = (q: (typeof parts)[number]) => {
      const [x, y, s, side] = q.spot, dot = devicePixelRatio, half = winW / 2, left = clamp(half + x - q.wide * (1 - side) / 2, 8, winW - 8 - q.wide) - half + stageW / 2;
      q.tag!.style.transform = `translate(${Math.round(left * dot) / dot}px,${Math.round(y * dot) / dot}px) scale(${s})`;
    };
    const plates = new ResizeObserver(es => es.forEach(e => { const q = parts.find(q => q.tag === e.target); if (q) { q.wide = q.tag!.offsetWidth; hang(q); } }));
    parts.forEach(q => q.tag && plates.observe(q.tag));
    const io = new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; });
    io.observe(el);

    const look = (q: (typeof parts)[number], dir: number) => {
      if (!q.pic || isClip(q.p) || q.dir === dir) return;
      q.dir = dir;
      q.pic.src = face(q.p.who, dir);
      if (!still) q.pic.animate([{ transform: 'scaleX(.6)' }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.23,1,.32,1)' });
    };

    const draw = (dt: number) => {
      /* the window and the scroll, read once: asked again after the writes below, they make the page lay itself out again */
      const Y = scrollY, W = winW = innerWidth, H = innerHeight;
      /* the table itself */
      const cx = 720;
      let rise = 0, spinIn = 0;
      /* three stretches of the scroll. g: the table turns, the camera rises, and the table becomes the loop of the system
         map; then the map stands; c: the loop grows into the whole table, the crew comes out of its dots and is introduced.
         ga is the first stretch's own clock: done a little early, so that the map stands whole before the stretch ends */
      const more = W > 760 ? SIDE : 0;                        /* a phone has no room beside its table: it has no fourth stretch (hero-round.css) */
      const kept = Math.max(1, long - H), part = kept / (GO + MAP + CREW + more);
      /* the stage follows the scroll a moment behind; a jump of the page it takes at once, and then everyone is where they belong at once */
      const leap = first || Math.abs(Y - lastY) > H * .6;
      sy = still || leap || Math.abs(Y - sy) < .4 ? Y : sy + (Y - sy) * (1 - Math.exp(-dt / EASE));
      lastY = Y; first = false;
      const g = clamp(sy / (part * GO)), c = clamp((sy - part * (GO + MAP)) / (part * CREW)), away = clamp((Y - kept) / (H * .06));
      const ga = clamp(g / .94), spun = smooth(ga), round = g >= 1;   /* round: everybody sits round the whole table, in the order of their rooms */
      /* a fourth stretch, the introduction: the table moves aside, stays there while the roles take their turns, and is back in the
         middle before the page moves on: the next screen takes the table over where it has always stood (story/Story.tsx) */
      const s4 = more ? clamp((sy - part * (GO + MAP + CREW)) / (part * more)) : 0, aside = smooth(clamp(s4 / .3)) * (1 - smooth(clamp((s4 - .78) / .22)));
      const cam = smooth(clamp(ga / .84));   /* 0: seen from low down, as the first screen has it; 1: from above */
      const grow = smooth(clamp((c - .03) / .27));
      const wide = W > 760, onTable = ON_TABLE && wide;   /* a phone's table is too small to read names on: it keeps the plates */
      const fit = Math.min(1, W / u / 1080);
      /* round the table: the headline and the table as one group in the middle of the window. From the table's middle: how far up
         the headline stands: over the tallest head, a plate open over it, a hop, and some air; and how far down it all reaches:
         the table, or the feet of the two in front */
      const [rx1, ry1] = wide ? [472, 186] : [376, 190], plate = 4.6 * Math.max(12 / u, 14.5);   /* a plate, open: .rtWho.on in hero-round.css */
      const sits = FIGS.map(p => ({ h: p.h, ...seat(SEAT[p.who], fit) }));
      const crown = Math.max(...sits.map(st => ry1 * fit * st.out * st.cb + (st.h - st.sink) * st.s));
      const feet = Math.max(...sits.map(st => st.cb > 0 ? 0 : st.sink * st.s - ry1 * fit * st.out * st.cb));
      const over = crown + 7 + plate + 20 + 14, under = Math.max(ry1 * fit + 36, feet + 10);
      const mid = Math.max(under + 8, (H / u + under - over - lineH / u) / 2), y1 = 442 - mid;
      /* the map: headline, loop and caption as one group in the middle of the window, the loop about as wide as the headline
         (window pixels). A narrow window: the names at its sides need room, and it stands taller. A low one: less air, then a smaller loop */
      const seen = Math.min(H, pinH), free = (seen - 24 - lineH - noteH - 2 * label) / 2;   /* free: what half the loop and the air over or under it can have */
      let lrx = Math.min(Math.max(215 * u, 190), (W / 2 - 100) / .87), lry = lrx * (wide ? .42 : .8);
      let air = Math.max(28, 50 * u);
      if (air * .875 + lry > free) { air = clamp((free - lry) / .875, 14, air); const k = clamp((free - air * .875) / lry, .6, 1); lrx *= k; lry *= k; }
      const top0 = (seen - lineH - noteH - 2 * (label + lry) - air * 1.75) / 2;
      /* the loop on the stage, in the frame's pixels: as the map has it, and from there the whole table's rim */
      const loop = [mix((top0 + lineH + label + air + lry - pinH) / u + 442, y1, grow), mix(lrx / u, rx1 * fit, grow), mix(lry / u, ry1 * fit, grow)];
      // Names on the rim leave one less line above the crew. Keep the table anchored.
      const headlineDrop = onTable ? 27 : 0;
      line.style.bottom = `${mix(pinH - top0 - lineH, (mid + over - headlineDrop) * u, grow)}px`;
      let [cy, rx, ry] = loop.map((to, j) => mix([558, 690, 233][j], to, cam));   /* the camera rises: the arc at the foot of the window is that loop */
      let turn = round ? (TURN - 360) * (1 - grow) : TURN * spun;
      if (round !== wasRound) { wasRound = round; was = turn; }   /* the same place, a turn apart: nobody swings from that */
      /* Scrolling speeds up the opening spin. */
      showT += dt * (1 + g * 12);
      const intro = opens && !still ? showT : 99;
      if (intro < 3) {
        rise = track(intro, [0, 190], [.7, 0, brake]); spinIn = track(intro, [.1, -LAP * 2], [2.15, 0, v => 1 - (1 - v) ** 3.2]);
        turn += spinIn;
      }
      cy += rise * (1 - cam);
      /* aside, the whole stage is drawn smaller about the table's middle, and moved: everything on it goes along as it is */
      const small = mix(1, SMALL, aside), shift = [(TO[0] - cx) * u * aside, TO[1] * u * aside];
      const move = aside ? `translate(${shift[0].toFixed(2)}px,${shift[1].toFixed(2)}px) scale(${small.toFixed(4)})` : '';
      if (move !== moved) { moved = move; stage.style.transformOrigin = `${cx * u}px ${cy * u}px`; stage.style.transform = move; }
      zoom = small;

      const v = (turn - was) / Math.max(dt, .001); was = turn;
      const vel = still ? 0 : clamp(v, -700, 700);
      const tilt = ry / rx, at = `translate(${cx * u}px,${cy * u}px)`;
      top.style.transform = `${at} scale(${rx / 695},${ry / 235})`;
      side.style.transform = `translate(${cx * u}px,${(cy + 26 * cam * (round ? grow : 1)) * u}px) scale(${rx / 695},${ry / 235})`;
      ticks.style.transform = `${at} scale(${rx / 690},${rx / 690 * tilt}) rotate(${turn}deg)`;
      veil.style.clipPath = `ellipse(${rx * u}px ${ry * u}px at ${cx * u}px ${cy * u}px)`;
      names?.place(cx * u, cy * u, rx * u, ry * u);

      /* the table's top goes as it turns into the loop, and comes again inside the loop as the loop grows */
      const here = round ? smooth(clamp((c - .06) / .2)) : 1 - smooth(clamp((ga - .1) / .38));
      [top, side, ticks, veil].forEach(e => { e.style.visibility = here ? 'visible' : 'hidden'; });
      top.style.opacity = side.style.opacity = ticks.style.opacity = String(here);
      /* the posts open up from the middle, and leave the table's edge free */
      const open = (onTable ? RING_OPEN : 620) * smooth(clamp((c - .2) / .26)), at3 = sy / kept * 3;   /* names on the table: the ring inside the rim is theirs */
      ran += still ? 0 : dt * (1 + clamp(Math.abs(at3 - seenAt) / Math.max(dt, .001) * 9, 0, 7)); seenAt = at3;   /* the page's scrolling hurries them on */
      toks(still ? c * 9 : ran, open / 690, cx * u, cy * u, rx * u, ry * u, u);
      Object.assign(tableNow, { stage, posts, run: still ? c * 9 : ran, open: open / 690, cx: cx * u * small, cy: cy * u * small, rx: rx * u * small, ry: ry * u * small });   /* from the corner of the stage as it is drawn: smaller while it is aside */
      sys?.draw({ x: cx * u, y: cy * u, rx: rx * u, ry: ry * u, under: ry * u + label + air * .75, gives: round ? clamp(c / .3) : 1 - clamp((ga - .15) / .85), dt });   /* the loop is the table's rim, coming and going */
      if (mail && sys) {                                     /* the post's dot goes to the middle of the table, and the posts open from it */
        const f = smooth(clamp((c - .05) / .17)), burst = clamp((c - .2) / .08), a0 = sys.at()[POST] * rad, on = round && c > 0 && burst < 1;
        mail.style.visibility = on ? 'visible' : 'hidden';
        if (on) { mail.style.transform = `translate(${mix(cx + rx * Math.sin(a0), cx, f) * u}px,${mix(cy - ry * Math.cos(a0), cy, f) * u}px) scale(${1 + f * .6 + burst * 5})`; mail.style.opacity = String(1 - burst); }
      }

      const stops = sys ? sys.at() : [];
      /* on the way to the loop: where on the rim the six dots are now (degrees), and where they were on the first screen */
      const edge = !round ? rim(rx, ry) : null, share = mix(D0, 1 / 6, smooth(clamp(ga / .4))), middle6 = mix(P0, TURN / 360, smooth(clamp(ga / .76)));
      const bead = (b: number) => edge!.at(middle6 + (b - 2.5) * share), bead0 = (b: number) => edge!.at(P0 + (b - 2.5) * D0);

      parts.forEach((q, i) => {
        const { p: piece, n } = q, clip = isClip(piece), rank = clip ? 0 : ORDER.indexOf(piece.who);
        let a, s, x, y, lean, z = 1, sink = piece.sink, show = 1, jump = 0;
        if (round) {
          if (q.seed) q.seed.style.setProperty('--o', '0');
          if (clip) { q.vis = 0; n.style.visibility = 'hidden'; shadows[i].style.opacity = '0'; if (q.seed) q.seed.style.visibility = 'hidden'; return; }   /* the two clips belong to the first screen */
          const b = SEAT[piece.who], st = seat(b, fit), { cb, out } = st;
          a = wrap(b, 360);
          const reach = W / 2 / u - .55 * piece.h * st.s - 2;   /* a narrow window: nobody stands outside it */
          x = cx + clamp(rx * out * Math.sin(b * rad), -reach, reach); y = cy - ry * out * cb;
          s = st.s; lean = 0; sink = st.sink;
          z = cb < -.02 ? 100 + Math.round(-cb * 9) : 1;
          /* out of the dots: a room's dot goes along the rim to the seats of its people, swells there, and they jump out of it,
             one after the other. Back up the page they go into it again */
          const leave = .05 + rank * .012, th = .27 + rank * .02, want = c > th, before = q.vis;
          q.vis = still || leap ? +want : clamp(q.vis + dt / (want ? .5 : -.16));
          if (want && before < 1 && q.vis === 1 && !leap && !still) q.landed = t;
          show = want ? back(clamp(q.vis / .7)) : q.vis; jump = want ? Math.sin(q.vis * Math.PI) * 54 * s : 0;
          if (q.seed) {
            const f = smooth(clamp((c - leave) / .2)), from = stops[stopOf(piece.who)], b2 = (from + wrap(b - from, 360) * f) * rad, o = 1 + (out - 1) * f;
            const size = (1 + .7 * smooth(clamp((c - leave - .2) / (th - leave - .2)))) * (1 - clamp(q.vis * 4));
            q.seed.style.visibility = c > 0 && size > 0 ? 'visible' : 'hidden';
            q.seed.style.transform = `translate(${(cx + rx * o * Math.sin(b2)) * u}px,${(cy - ry * o * Math.cos(b2)) * u}px) scale(${size})`;
            q.seed.style.setProperty('--f', f.toFixed(2));
          }
        } else {
          /* everyone rides the turning rim beside their dot, and goes into it, the ones on the right first */
          const th = .03 + (parts.length - 1 - i) * .012, at = bead(BEAD[i]);
          a = wrap(piece.at + spinIn, LAP) + at - bead0(BEAD[i]);
          s = sizeAt(a, clip); lean = wrap(a, 360) * (clip ? .33 : .06);
          if (clip && piece.clip === 'kickflip') sink = track(Math.abs(a), [0, 48], [16, 62], [29.6, 33]);   /* lower near the middle: the field is right above */
          const low = Math.max(0, Math.abs(wrap(a, 360)) - 57) * 9 * (1 - cam);   /* the frame's own arc falls away faster at its ends */
          x = cx + rx * Math.sin(a * rad); y = cy - ry * Math.cos(a * rad) + low;
          const want = ga < th, before = q.vis;
          q.vis = still || leap ? +want : clamp(q.vis + dt / (want ? .5 : -.16));
          if (want && before < 1 && q.vis === 1 && !leap && !still) q.landed = t;
          show = want ? back(clamp(q.vis / .7)) : q.vis; jump = want ? Math.sin(q.vis * Math.PI) * (clip ? 26 : 54) * s : 0;
          /* the dot is on the true rim. The last of the way in, and the first of the way out, they are between it and their place */
          const bx = cx + rx * Math.sin(at * rad), by = cy - ry * Math.cos(at * rad), near = want ? smooth(clamp(q.vis / .6)) : q.vis;
          x = mix(bx, x, near); y = mix(by, y, near);
          if (q.seed) {                                      /* it swells as they go in, and takes the line's ink */
            const since = clamp((ga - th) / .3), size = (1.7 - .7 * clamp(since * 5)) * (1 - clamp(q.vis * 4));
            q.seed.style.visibility = ga > 0 && ga < 1 && size > 0 ? 'visible' : 'hidden';
            q.seed.style.transform = `translate(${bx * u}px,${by * u}px) scale(${size})`;
            q.seed.style.setProperty('--f', clip ? '0' : (1 - smooth(since)).toFixed(2));
            q.seed.style.setProperty('--o', (BEAD[i] + 3) % 6 === POST ? smooth(clamp((ga - .6) / .35)).toFixed(2) : '0');
          }
        }

        /* what stands on something that turns leans back, then rocks to a stop; the tag on a clip swings further */
        const load = clamp(-vel * (clip ? .035 : .06), -13, 13);
        for (let k = 0; k < 2; k++) {
          const h = Math.min(dt, .034) / 2;
          q.leanV += ((load - q.lean) * 130 - q.leanV * 8.5) * h; q.lean += q.leanV * h;
          q.swingV += ((load * 1.5 - q.swing) * 70 - q.swingV * 5) * h; q.swing += q.swingV * h;
        }

        /* Each figure hops out of its dot and settles as it lands. */
        const since = t - q.hop; let up = (since > 0 && since < .5 ? Math.sin(since / .5 * Math.PI) * (clip ? 8 : 20) : 0) + jump, fat = knock(t, q.hop + .46, clip ? .02 : .07, 22, 7) + knock(t, q.landed, clip ? .04 : .1, 22, 7), pop = show;
        if (!clip) {
          /* round the table they come out facing us, then turn to the middle: the two at the far middle stay as they are, the others show a side, also the two in front */
          if (round) look(q, q.vis < 1 || t - q.landed < .12 || Math.abs(a) < 28 ? 0 : a > 0 ? 1 : 2);
          else look(q, Math.abs(a) < 7 ? 0 : (piece as Fig).dir);
        }
        if (piece.at === 0 && !clip) up += still ? 0 : Math.sin(t * 1.7) * 3.5 * (1 - cam);
        if (intro < 4) {
          const land = 2.3;
          if (i === HOME) { up += intro < land ? track(intro, [1.75, 620], [land, 0, w => w * w]) : 0; fat += knock(intro, land, .17, 20, 6); pop *= intro > 1.7 ? 1 : 0; }
          else { pop *= track(intro, [.25 + ((i * 7) % 10) * .1, 0], [.62 + ((i * 7) % 10) * .1, 1, back]); up += Math.max(0, knock(intro, land + Math.abs(a) * .004, 26, 13, 6)); }
          if (q.pill) q.pill.style.scale = String(track(intro, [2.45 + (i > HOME ? .14 : 0), 0], [2.85 + (i > HOME ? .14 : 0), 1, back]));
        }
        const breathe = still ? 0 : Math.sin(t * 2.1 + i * 1.7) * .008;
        n.style.zIndex = String(z);
        n.style.visibility = show <= 0 || (!round && Math.abs(a) > 100) ? 'hidden' : 'visible';
        n.style.transform = `translate(${x * u}px,${(y + sink * s - up) * u}px) rotate(${lean + q.lean}deg) scale(${s * pop * (1 + fat * .6 - breathe * .5)},${s * pop * (1 - fat + breathe)})`;
        if (q.pill) {
          const f = clip && piece.clip === 'sound' ? smooth(clamp((a - 4) / 22)) * (1 - cam) : 0;
          q.pill.style.transform = `translate(${mix(-90, 34, f) * u}px,${mix(-168, -211, f) * u}px) rotate(${q.swing * 1.2}deg)`;
        }
        if (q.tag && !isClip(piece)) {
          /* the name plate, on the outer side, so that nothing lies on the table but the posts; it rides along when they hop.
             Over the head, opening upward; at the two before the ends a little outward, clear of the table's end. The two in front
             have the table over their heads: theirs is beside them, opening outward.
             A phone shows only the speaker's, and the heads stand close: there it is over the tallest head, whoever speaks */
          const f = !round || left(piece.who) ? 0 : clamp((c - .47 - rank * .01) / .06) * (1 - away), turn = Math.cos(a * rad), side = wide && turn < -.6 ? Math.sign(a) : 0;   /* they go as the page moves on */
          const at = side ? (side < 0 ? 'left' : 'right') : 'over';
          /* the names on the table: the plate is only what the speaker says, and comes and goes with their turn */
          /* beside the table the roles are introduced: theirs are the dark names, the others stand back a little */
          names?.set(piece.who, onTable ? f : 0, aside ? cast.includes(piece.who) : piece.who === speaks);
          const dim = cast.length > 0 && !cast.includes(piece.who);
          if (dim !== q.dim) { q.dim = dim; n.classList.toggle('dim', dim); }
          heads[piece.who] = [x * u, (y + (sink - piece.h) * s - up) * u];
          if (onTable) q.said = still || leap ? +(piece.who === speaks) : clamp(q.said + dt / (piece.who === speaks ? .2 : -.14));
          else q.said = 0;                                  /* a narrow window made wide again: nobody's old turn shows */
          const lit = onTable ? f * q.said : f, big = (.8 + .2 * back(f)) * (onTable ? .86 + .14 * back(q.said) : 1);
          q.tag.style.visibility = lit ? 'visible' : 'hidden';
          q.tag.classList.toggle('on', piece.who === speaks);
          if (q.tag.dataset.at !== at) q.tag.dataset.at = at;
          if (lit) {
            q.tag.style.opacity = String(clamp(f * 2) * (onTable ? q.said : 1));
            q.spot = side ? [(x - 720 + side * (piece.h * s * q.girth / 2 + 8)) * u, (y + (sink - piece.h * .42) * s - up) * u, big, side]
              : [(x - 720 + (wide && turn < .2 ? Math.sign(a) * 30 : 0)) * u, ((wide ? y + (sink - piece.h) * s : cy - crown) - up - 7) * u, big, 0];
            hang(q);
          }
        }
        const sh = shadows[i], low = tilt / .338, lifted = clip ? 0 : clamp(up / 60);
        sh.style.transform = `translate(${x * u}px,${(y + (piece.sink < 0 && cam < .5 ? 38 : 12)) * u}px) rotate(${a * .3 * (1 - cam)}deg) scale(${s * pop * (clip ? 1.3 : 1)},${s * pop * low})`;
        sh.style.opacity = String(!clip && left(piece.who) ? 0 : (piece.sink < 0 ? .2 : .12) * (1 - lifted) * clamp(show));
      });

      /* the introduction: where its block stands on the pin, and where the heads are there, the stage being moved and smaller */
      if (meet) {
        const ox = pinW / 2 - 720 * u, oy = pinH - 442 * u, ax = cx * u, ay = cy * u;
        const onPin = (p: [number, number]): [number, number] => [ox + ax + (p[0] - ax) * small + shift[0], oy + ay + (p[1] - ay) * small + shift[1]];
        if (cast.length > 0 && asked >= 0 && !left(asked)) meet.ask(asked);
        const next = meet.draw({ aside, dt, t, still, step: Math.min(5, Math.floor(clamp((s4 - .3) / .48) * 6)), u, x: ox + BLOCK[0] * u, y: oy + ay + shift[1] + BLOCK[1] * u,
          ceil: oy + ay + shift[1] - (crown + 20) * u * small, head: who => heads[who] ? onPin(heads[who]) : null });
        if (next !== cast) { cast = next; if (!still) parts.forEach(q => { if (!isClip(q.p) && next.includes(q.p.who)) q.hop = t; }); }   /* whose turn it is hops */
      }

      /* one speaks at a time; whoever is pointed at has the floor */
      const say = (who: number) => { speaks = who; since0 = t; const q = parts.find(q => !isClip(q.p) && q.p.who === who); if (q && !still) q.hop = t; };
      const after = (who: number) => ORDER.slice(ORDER.indexOf(who) + 1).concat(ORDER).find(w => !left(w))!;
      if (c < .56 || away > .5 || aside > 0) speaks = -1;        /* beside the table the block speaks for them */
      else if (asked >= 0 && !left(asked)) { if (asked !== speaks) say(asked); }
      else if (still) { const who = ORDER[Math.min(7, Math.floor((c - .56) / .44 * 8))]; if (who !== speaks) say(who); }   /* nothing moves by itself: the page turns to the next */
      else if (speaks < 0) say(ORDER[0]);
      else if (t - since0 > 1.7 || left(speaks)) say(after(speaks));

      hero.classList.toggle('rtHere', Y < long - H * .7);
      const f = clamp((g - .2) / .25); line.style.opacity = String(f); line.style.transform = `translateY(${(1 - brake(f)) * 24}px)`;
      /* the first headline leaves at twice the page's pace, and is gone before the next one stands there */
      if (copy) { const gone = smooth(clamp((g - .03) / .19)); copy.style.transform = `translateY(${-Math.min(Y, H)}px)`; copy.style.opacity = String(1 - gone); copy.style.visibility = gone < 1 ? '' : 'hidden'; }
    };

    const frame = (now: number) => {
      id = requestAnimationFrame(frame);
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (!seen) return;
      t += dt;
      draw(dt);
    };

    // Preload the side views before the crew turns.
    FIGS.forEach(p => [0, 1, 2].forEach(d => { new Image().src = face(p.who, d); }));
    draw(.016);
    id = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(id); ac.abort(); ro.disconnect(); plates.disconnect(); io.disconnect(); sys?.stop(); names?.stop(); meet?.stop(); stage.style.transform = stage.style.transformOrigin = ''; nodes.forEach(n => n.classList.remove('dim')); hero.classList.remove('rtHere'); if (copy) copy.style.transform = copy.style.opacity = copy.style.visibility = ''; if (tableNow.stage === stage) tableNow.stage = tableNow.posts = null; };
  }, []);

  return (
    <div className="rtPin" ref={root}>
      <ul className="rtCrew" aria-label="The crew">{ORDER.map(who => <li key={who}>{nameOf(who)[1]}: {LINES[who]}</li>)}</ul>
      <p className="rtLine"><span>Going viral was luck.</span> <span>Now it’s a system.</span></p>
      <div className="rtStage" data-names={ON_TABLE ? 'table' : undefined}>
        {RING.map((p, i) => (
          <span key={i} className={'rtPiece' + (isClip(p) ? ' clip' : '')} data-who={isClip(p) ? undefined : p.who} aria-hidden="true">
            {isClip(p) ? <ClipCard of={p.clip} /> : <img className="rtFig" src={face(p.who, p.dir)} alt="" draggable={false} style={{ '--h': p.h } as Vars} />}
          </span>
        ))}
        <i className="rtSide" />
        <i className="rtTop" />
        <svg className="rtTicks" viewBox="-690 -690 1380 1380" aria-hidden="true"><circle r="676" pathLength="360" /><circle r="672" pathLength="360" className="long" /></svg>
        {ON_TABLE && <TableNames seats={SEAT} />}
        <Toks />
        <span className="rtShadows">{RING.map((_, i) => <i key={i} className="rtShadow" />)}</span>
        {ORDER.map(who => <Who key={who} who={who} />)}
        <System />
        {RING.map((p, i) => <i key={i} className="rtSeed" style={{ '--tone': isClip(p) ? 'var(--ink)' : nameOf(p.who)[2] } as Vars} />)}
        <i className="rtSeed post" />
      </div>
      {INTRO !== 'off' && <Intro />}
    </div>
  );
}
