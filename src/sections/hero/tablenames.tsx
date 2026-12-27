/* Desktop shows names on the table by default. Use ?names=plates to preview the overhead labels.
   Each name lies flat on the top, on the ring between the rim's ticks and the posts, at its owner's seat. It runs along
   the rim and stands upright as seen from the front: the far ones read clockwise, the near ones the other way round.
   The dot before it has its owner's colour: the dot they jumped out of.
   Roundtable.tsx lays the ring on the table and says how far each name is there and who speaks. What the speaker says
   is then a bubble of its own: the plate, without its name. A phone's table is too small to read: it keeps the plates.
   Styles: public/styles/hero-round.css. */
import type { Vars } from '../../components/parts';
import { nameOf, ORDER } from './intros';
import { brake } from './timeline';

export const ON_TABLE = (new URLSearchParams(location.search).get('names') ?? 'table') === 'table';
/** how far the posts open (the table's radius is 690) when the names have the ring; without them it is 620 */
export const RING_OPEN = 500;

/* in the table's own units, its radius being 690: the middle of the ring; the letters, and how much of that a capital
   takes; the dot's radius and the air after it; how much of the rim a name's line has to either side (degrees) */
const R = 580, SIZE = 47, CAP = .7, DOT = 8.5, GAP = 15, SPAN = 60;
const rad = Math.PI / 180;
const pt = (r: number, a: number) => [r * Math.sin(a * rad), -r * Math.cos(a * rad)].map(v => v.toFixed(1));
/* where a name lies, from its owner's seat (degrees, clockwise from the far middle): the two in front have theirs a
   little toward the near middle, clear of their heads, and the two at the ends a little further back, clear of those */
const lies = (seat: number) => { const a = Math.abs(seat); return seat + Math.sign(seat) * (a > 130 ? 5 : a > 90 ? -2 : 0); };
const far = (at: number) => Math.cos(at * rad) > 0;           /* on the far half the letters' heads point outward */
const line = (at: number) => R + (far(at) ? -1 : 1) * SIZE * CAP / 2;   /* the radius a name is written on: the letters' middle is the ring's */

export function TableNames({ seats }: { seats: Record<number, number> }) {
  return (
    <svg className="rtNames" viewBox="-690 -690 1380 1380" preserveAspectRatio="none" aria-hidden="true">
      {ORDER.map(who => {
        const [, name, tone] = nameOf(who), at = lies(seats[who]), r = line(at), way = far(at) ? 1 : -1;
        const [x0, y0] = pt(r, at - way * SPAN), [x1, y1] = pt(r, at + way * SPAN);
        return (
          <g key={who} data-who={who} data-at={at} style={{ '--tone': tone } as Vars}>
            <path id={'rtName' + who} d={`M${x0} ${y0}A${r} ${r} 0 0 ${way > 0 ? 1 : 0} ${x1} ${y1}`} />
            <text textAnchor="middle"><textPath href={'#rtName' + who} startOffset="50%">{name}</textPath></text>
            <circle r={DOT} />
          </g>
        );
      })}
    </svg>
  );
}

/** Lays the ring of names on the table and shows them. place: the table on the stage, in pixels (its middle and its two
    radii). set: how far somebody's name is there (0–1), and whether they speak. */
export function runNames(root: SVGSVGElement) {
  /* they start hidden and silent, also when this is set up again on names an earlier run has left shown (a hot reload) */
  root.style.visibility = '';
  const rows = new Map([...root.querySelectorAll<SVGGElement>('g')].map(g => {
    g.classList.remove('on'); g.style.opacity = ''; g.removeAttribute('transform');
    return [+g.dataset.who!, { g, at: +g.dataset.at!, f: 0, on: false }];
  }));
  let stale = true, box = '', seen = false;
  const again = () => { stale = true; };                       /* the page's type has come: the names are another length */
  document.fonts.addEventListener('loadingdone', again);

  /* the dot and the name as one group, its middle at the seat: the name moves on by half of what the dot takes */
  const lay = () => {
    let all = true;
    rows.forEach(({ g, at }) => {
      const words = g.querySelector('textPath')!, dot = g.querySelector('circle')!, long = words.getComputedTextLength();
      if (!long) { all = false; return; }
      const r = line(at), way = far(at) ? 1 : -1, lead = 2 * DOT + GAP;
      words.setAttribute('startOffset', (r * SPAN * rad + lead / 2).toFixed(1));
      const [x, y] = pt(r + way * SIZE * .29, at - way * ((long + lead) / 2 - DOT) / r / rad);
      dot.setAttribute('cx', x); dot.setAttribute('cy', y);
    });
    return all;
  };

  return {
    place(x: number, y: number, a: number, b: number) {
      let any = false;
      rows.forEach(r => { if (r.f > 0) any = true; });
      if (any !== seen) { seen = any; root.style.visibility = any ? 'visible' : 'hidden'; }
      if (!any) return;
      /* the picture is drawn at the size it has on the table, not drawn round and then pressed flat: the letters stay sharp */
      const key = [x, y, a, b].map(v => v.toFixed(1)).join();
      if (key !== box) { box = key; root.style.width = `${2 * a}px`; root.style.height = `${2 * b}px`; root.style.transform = `translate(${x - a}px,${y - b}px)`; }
      if (stale) stale = !lay();
    },
    set(who: number, f: number, on: boolean) {
      const r = rows.get(who);
      if (!r) return;
      if (f !== r.f) { r.f = f; r.g.style.opacity = String(f); r.g.setAttribute('transform', `scale(${(1 + .035 * (1 - brake(f))).toFixed(4)})`); }   /* it comes in from the rim */
      if (on !== r.on) { r.on = on; r.g.classList.toggle('on', on); }
    },
    stop: () => document.fonts.removeEventListener('loadingdone', again)
  };
}
