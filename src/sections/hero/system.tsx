/* The system map (d): what the round table of the first screen turns into. A loop: the five rooms a video goes
   through, the post, and the way its numbers come back to the first room. A pulse goes round and lights the name
   of each stop; whoever points at a stop holds it there. The platform logos sit in the middle; as the loop grows into the
   table they grow too, into the first three posts on it (toks.tsx).
   The loop is the table's rim, before and after. Coming, it is one closed ring that Roundtable.tsx brings in with the
   turning table: the ring opens into the arcs, and the words come. Going, the same backwards: the words leave, the
   line closes, and Roundtable.tsx grows it into the rim of the whole table. While it is a ring its dots are
   Roundtable.tsx's (.rtSeed): they are the crew.
   Roundtable.tsx says where the loop stands and how much of a ring it is. Styles: public/styles/hero-round.css. */
import { colorPlatformMarks } from '../../data/site';
import { calm } from './clock';
import { smooth } from './timeline';
import type { Mark } from './toks';

/* In the order a video goes round, clockwise from the far middle; the six share the line evenly (even()). side: where
   its name stands. stay: seconds the pulse rests there. crew: who works there.
   The last one is not a room: the video is out, and what it did comes back (the dashed arc). */
const STOPS = [
  { no: '01', name: 'Brainstorm', says: 'Your product goes in. One click.', side: 'n', stay: 1.7, crew: [0] },
  { no: '02', name: 'Research', says: 'Starts from hits that are trending now.', side: 'e', stay: 1.7, crew: [2] },
  { no: '03', name: 'Script', says: 'A hook in the first two seconds.', side: 'e', stay: 1.7, crew: [5, 3] },
  { no: '04', name: 'Generate', says: 'Every shot planned and made for you.', side: 's', stay: 1.7, crew: [4, 7] },
  { no: '05', name: 'Edit', says: 'Cut, captioned and checked.', side: 'w', stay: 1.7, crew: [1, 6] },
  { no: '06', name: 'Post', says: 'The numbers come back. The next one starts sharper.', side: 'w', stay: 2.6, crew: [] as number[] }
];
const N = STOPS.length, BACK = N - 1;
const CLEAR = 14, ORBIT = 16, GOING = .9;                       /* pixels a line keeps off a dot; the dotted orbit outside the loop; seconds the pulse takes from a stop to the next */
/** the row of logos: how large one is, and how far it is from one to the next, as shares of the row's width */
export const LOGO = [.25, .375];
/** the stop somebody works at, and the one the posts leave from */
export const stopOf = (who: number) => STOPS.findIndex(s => s.crew.includes(who)), POST = BACK;

const rad = Math.PI / 180;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** An ellipse's rim by its length. at(f): the angle (degrees, clockwise from the far middle) a share f of the way round;
    f may be more than one turn, or less than none. Only the ellipse's shape matters, so the last one is kept. */
let kept: { shape: number; at: (f: number) => number } | null = null;
export function rim(rx: number, ry: number) {
  const shape = Math.round(ry / rx * 1e5);
  if (kept?.shape === shape) return kept;
  const n = 720, sums = new Float64Array(n + 1);              /* the length up to each half degree */
  for (let i = 0; i < n; i++) { const a = (i + .5) * .5 * rad; sums[i + 1] = sums[i] + Math.hypot(rx * Math.cos(a), ry * Math.sin(a)); }
  const at = (f: number) => {
    const turns = Math.floor(f), want = (f - turns) * sums[n];
    let lo = 0, hi = n;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (sums[m] <= want) lo = m; else hi = m; }
    return turns * 360 + (lo + (want - sums[lo]) / (sums[hi] - sums[lo] || 1)) * .5;
  };
  return (kept = { shape, at });
}
/** Where n stops stand on an ellipse so that the line from each to the next is the same length: degrees, clockwise from the far middle. */
const even = (rx: number, ry: number, n: number) => { const { at } = rim(rx, ry); return Array.from({ length: n }, (_, i) => at(i / n)); };
/** What Roundtable.tsx says each frame. x, y, rx, ry: the loop on the stage, in pixels. under: how far under its middle the
    caption stands. gives: 0 the map as it stands; up to 1 it is only the table's rim, and at 1 it is not there. dt: seconds since the last frame.
    row: how wide the row of logos is, marks: where each of them is once they have left it. */
export type MapNow = { x: number; y: number; rx: number; ry: number; under: number; gives: number; dt: number; row: number; marks: Mark[] | null };

export function System() {
  return (
    <div className="sy" role="group" aria-label="How 2mv works: five rooms in one loop">
      <svg className="syLines" aria-hidden="true">
        <ellipse className="syOrbit" />
        <ellipse className="syRim" />
        <g className="syWay">
          {STOPS.map((_, i) => <path key={i} className={'syArc' + (i === BACK ? ' back' : '')} />)}
          {STOPS.map((_, i) => <path key={i} className="syHead" d="M-6.5 -4.5L0 0L-6.5 4.5" />)}
        </g>
        <g className="syPulse"><circle r="11" /><circle r="3.5" /></g>
      </svg>
      {STOPS.map((s, i) => (
        <button key={i} type="button" className={'syStop' + (i === BACK ? ' out' : '')} data-side={s.side} aria-label={`${s.no} ${s.name}: ${s.says}`}>
          <i />
          <span><small>{s.no}</small>{s.name}</span>
        </button>
      ))}
      <div className="syPlatforms" dangerouslySetInnerHTML={{ __html: colorPlatformMarks }} />
      <p className="syNote">Five rooms. One loop. <span>Every post makes the next one sharper.</span></p>
    </div>
  );
}

/** Draws the map. What it gives back: draw (see MapNow), where the stops stand now (degrees), and how much room a
    stop's name and the caption take (pixels). */
export function runSystem(root: HTMLElement) {
  const still = calm(), ac = new AbortController(), on = { signal: ac.signal };
  const get = <T extends Element>(s: string) => root.querySelector<T>(s)!, all = <T extends Element>(s: string) => [...root.querySelectorAll<T>(s)];
  const orbit = get<SVGEllipseElement>('.syOrbit'), rim = get<SVGEllipseElement>('.syRim'), way = get<SVGGElement>('.syWay');
  const arcs = all<SVGPathElement>('.syArc'), heads = all<SVGPathElement>('.syHead'), pulse = get<SVGGElement>('.syPulse');
  const stops = all<HTMLElement>('.syStop'), names = all<HTMLElement>('.syStop span'), platforms = get<HTMLElement>('.syPlatforms'), note = get<HTMLElement>('.syNote');

  const logos = [...platforms.children] as SVGElement[];
  let shown = false, laid = '', drawn = '', ringed = '', lit = -1, ready = false;
  let k = 0, since = 0, asked = -1, jump = -1, pos = 0, drift = 0;   /* the stop the pulse is at or has left, and for how long; where it is drawn */
  let cx = 0, cy = 0, rx = 1, ry = 1, under = 0, ends: [number, number][] = [];
  let A = STOPS.map((_, i) => i * 360 / N);                    /* where the stops stand: laid out again whenever the loop changes */
  const to = (i: number) => (i + 1 < N ? A[i + 1] : 360);      /* where the arc that leaves a stop ends */

  stops.forEach((b, i) => {
    b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') asked = i; }, on);
    b.addEventListener('pointerleave', () => { if (asked === i) asked = -1; }, on);
    b.addEventListener('focus', () => { if (b.matches(':focus-visible')) asked = i; }, on);
    b.addEventListener('blur', () => { if (asked === i) asked = -1; }, on);
    b.addEventListener('click', () => { jump = i; }, on);      /* a tap: the pulse goes there and runs on from it */
  });

  const pt = (a: number, more = 0): [number, number] => [cx + (rx + more) * Math.sin(a * rad), cy - (ry + more) * Math.cos(a * rad)];
  const per = (a: number) => Math.hypot(rx * Math.cos(a * rad), ry * Math.sin(a * rad)) * rad;   /* pixels a degree, at that place */
  const arc = (a0: number, a1: number) => {
    const [x0, y0] = pt(a0), [x1, y1] = pt(a1);
    return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${rx.toFixed(1)} ${ry.toFixed(1)} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  };

  const ring = (e: SVGEllipseElement, more = 0) => { e.setAttribute('cx', String(cx)); e.setAttribute('cy', String(cy)); e.setAttribute('rx', String(rx + more)); e.setAttribute('ry', String(ry + more)); };
  const lay = () => {
    ring(orbit, ORBIT);
    ends = A.map((a, i) => [a + CLEAR / per(a), to(i) - (CLEAR + 2) / per(to(i))]);
    arcs.forEach((p, i) => p.setAttribute('d', arc(ends[i][0], ends[i][1])));
    heads.forEach((h, i) => {
      const a = ends[i][1], [x, y] = pt(a);
      h.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(Math.atan2(ry * Math.sin(a * rad), rx * Math.cos(a * rad)) / rad).toFixed(1)})`);
    });
    stops.forEach((b, i) => { const [x, y] = pt(A[i]); b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; });
  };

  const say = (i: number) => {
    lit = i;
    stops.forEach((b, j) => b.classList.toggle('on', j === i));
  };

  const draw = ({ x, y, rx: a, ry: b, under: low, gives, dt, row, marks }: MapNow) => {
    /* where the stops stand is worked out also while it is not to be seen: Roundtable.tsx asks. The page is written only when it shows */
    const key = [x, y, a, b, low].map(v => v.toFixed(1)).join();
    if (key !== laid) { laid = key; cx = x; cy = y; rx = a; ry = b; under = low; A = even(rx, ry, N); }
    const vis = gives < 1;
    if (vis !== shown) { shown = vis; root.style.visibility = vis ? 'visible' : 'hidden'; if (!vis) { asked = jump = -1; k = since = pos = 0; say(0); ready = false; root.classList.remove('ready'); } }   /* or the pulse would still be there, fading, when the map comes back */
    if (!vis) return;
    /* as long as it is a ring only the ring is drawn; the arcs, the names and the dots come from where it begins to open */
    if (ringed !== laid) { ringed = laid; ring(rim); }
    if (drawn !== laid && gives < .3) { drawn = laid; lay(); }
    const span = `${row.toFixed(1)}px`;
    if (platforms.style.width !== span) platforms.style.width = span;

    /* from the ring to the map: the ring comes with the table's rim, opens into the arcs, and the words come last */
    const told = 1 - clamp(gives / .18), shut = smooth(clamp(gives / .3));
    root.classList.toggle('given', gives > 0);
    names.forEach(n => { n.style.opacity = told.toFixed(3); });
    way.style.opacity = String(1 - shut);
    rim.style.opacity = String(shut * (1 - smooth(clamp((gives - .62) / .38))));
    orbit.style.opacity = note.style.opacity = String(told);
    platforms.style.opacity = marks ? '1' : String(told);
    logos.forEach((l, i) => {
      const m = marks?.[i];
      l.style.transform = m ? `translate(${(m[0] - (i - 1) * LOGO[1] * row).toFixed(2)}px,${m[1].toFixed(2)}px) scale(${m[2].toFixed(4)})` : '';
      l.style.opacity = m ? m[3].toFixed(3) : '';
    });
    platforms.style.transform = `translate(${cx.toFixed(1)}px,${cy.toFixed(1)}px)`;
    note.style.transform = `translate(${cx.toFixed(1)}px,${(cy + under + (1 - told) * 10).toFixed(1)}px)`;
    if (!still && told) { drift -= dt * 5; orbit.style.strokeDashoffset = drift.toFixed(2); }

    const whole = gives === 0;
    root.classList.toggle('ready', whole);
    let goal: number;
    if (whole && !still) {                                     /* it stands: the pulse goes round by itself */
      if (!ready) { k = 0; since = 0; pos = 360; }
      if (jump >= 0) { k = jump; since = 0; }
      if (asked >= 0) { k = asked; since = 0; }
      else since += dt;
      const span = to(k) - A[k], stay = STOPS[k].stay;
      if (since >= stay + GOING) { k = (k + 1) % N; since = 0; goal = A[k]; }
      else goal = A[k] + span * smooth(clamp((since - stay) / GOING));
      jump = -1;
    } else if (whole) {                                        /* nothing moves by itself: the stop that is asked for */
      k = asked >= 0 ? asked : jump >= 0 ? jump : k;
      goal = A[k];
    } else { goal = pos; jump = -1; }                          /* on its way: the pulse fades where it is */
    ready = whole;
    if (k !== lit) say(k);

    const gap = ((goal - pos + 540) % 360) - 180;
    pos = still ? goal : pos + gap * Math.min(1, dt * 12);
    const [px, py] = pt(pos);
    pulse.setAttribute('transform', `translate(${px.toFixed(1)} ${py.toFixed(1)})`);
  };

  /* pixels: what a stop's name takes beyond its dot, and how tall the caption is */
  const sizes = (): [name: number, note: number] => [(parseFloat(getComputedStyle(root).getPropertyValue('--gap')) || 26) + (stops[3].querySelector('span')!.offsetHeight || 22), note.offsetHeight];
  return { draw, sizes, at: () => A, stop: () => ac.abort() };
}
