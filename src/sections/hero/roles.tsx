/* Meet the team, beside the round table (Roundtable.tsx). Once the crew has come out and everybody has a name, the table
   moves to the left and makes room: one role at a time is introduced on the right, in the words of the positioning
   document (7.4: six roles; the eight at the table share them out). Two forms, to compare:
     ?intro=line (the default)  the words stand in the clear, joined to their owner by a thin line
     ?intro=says                one large line in their own voice, in a glass bubble
     ?intro=off                 the table as it was
   A phone keeps the table as it was. Roundtable.tsx says how far the table has moved aside, where the block stands and
   where everybody's head is; this file owns whose turn it is and what is written. Styles: public/styles/hero-round.css. */
import { files } from '../../media';
import { brake, smooth } from './timeline';

const asked = new URLSearchParams(location.search).get('intro');
export const INTRO: 'line' | 'says' | 'off' = asked === 'says' || asked === 'off' ? asked : 'line';
/** how much of the scroll the introduction has while the stage is held (svh). hero-round.css makes the hero as much taller */
export const SIDE = INTRO === 'off' ? 0 : 130;

/* who: the ones at the table who do it (ids as in studioTeam); the first is the face. from: whose head the thin line starts
   at, if not the first's. does: as the page says it; says: as they say it; tags: three words under it */
type Role = { name: string; who: number[]; from?: number; does: string; says: string; tags: [string, string, string] };
export const ROLES: Role[] = [
  { name: 'The Researcher', who: [2], does: 'Watches what’s taking off in your space, every day.', says: 'I watch what’s taking off in your space, every day.', tags: ['TikTok', 'Reels', 'Shorts'] },
  { name: 'The Analyst', who: [6], does: 'Breaks down every hit frame by frame, and who it’s landing with.', says: 'I break down every hit, frame by frame.', tags: ['Hook', 'Format', 'Pacing'] },
  { name: 'The Strategist', who: [0], does: 'Picks the viral templates that fit you, and plans your posting calendar.', says: 'I pick your templates and plan your calendar.', tags: ['Templates', 'Calendar', 'Testing'] },
  { name: 'The Writer', who: [5], does: 'Writes your ideas, hooks and scripts. Only the strong ones move on.', says: 'I write your scripts. Only the strong ones move on.', tags: ['Ideas', 'Hooks', 'Scripts'] },
  { name: 'The Producer', who: [4, 7, 1], from: 1, does: 'Turns each script into a finished video, with voiceover, music and sound.', says: 'We turn each script into a finished video.', tags: ['Prompts', 'Voiceover', 'Music'] },
  { name: 'The Performance Analyst', who: [3], does: 'Tracks how your videos perform, and makes more of what works.', says: 'I track every video, and make more of what works.', tags: ['Tracks', 'Learns', 'Repeats'] }
];
const N = ROLES.length, NOBODY: readonly number[] = [];
const TURN = 4.2, REST = 7;                                   /* seconds a role has before the next comes by itself; and how long it waits once the visitor has chosen */
const no = (i: number) => String(i + 1).padStart(2, '0');
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const faceOf = (r: Role) => files['a' + r.who[0] + '0'];

const Arrow = ({ back }: { back?: boolean }) => <svg viewBox="0 0 18 18" aria-hidden="true"><path d={back ? 'M15 9H3M8 4L3 9l5 5' : 'M3 9h12M10 4l5 5-5 5'} /></svg>;

/** The block, with the first role written in it; runIntro writes the others. */
export function Intro() {
  const r = ROLES[0];
  return (
    <>
      {INTRO === 'line' && <svg className="rtLead" aria-hidden="true"><path pathLength={1} /><circle r="3.5" /></svg>}
      <section className="rtIntro" data-kind={INTRO} aria-label="Meet your AI content team">
        {INTRO === 'line' ? (
          <>
            <div className="rtIntroText">
              <span className="rtIntroCount">{no(0)} / {no(N - 1)}</span>
              <p className="rtIntroName">{r.name}</p>
              <p className="rtIntroDoes">{r.does}</p>
              <ul className="rtIntroTags">{r.tags.map((t, i) => <li key={i}>{t}</li>)}</ul>
            </div>
            <button type="button" className="rtIntroNext" data-go="1"><span>{ROLES[1].name}</span><Arrow /></button>
          </>
        ) : (
          <>
            <div className="rtIntroSays"><p>{r.says}</p></div>
            <div className="rtIntroRow">
              <img src={faceOf(r)} alt="" draggable={false} />
              <div><p className="rtIntroName">{r.name}</p><span className="rtIntroCount">{no(0)} / {no(N - 1)}</span></div>
              <span className="rtIntroKeys">
                <button type="button" data-go="-1" aria-label="Previous role"><Arrow back /></button>
                <button type="button" className="go" data-go="1" aria-label="Next role"><Arrow /></button>
              </span>
            </div>
          </>
        )}
      </section>
    </>
  );
}

/** what Roundtable.tsx tells it each frame. aside: how far the table has moved aside (0–1). x, y: where the block's bottom
    left is on the pin, ceil: a level over everybody's head, head: the top of somebody's head (all in the pin's pixels).
    step: the role the scroll stands at, for when nothing moves by itself (still). u: one pixel of the frame */
type Frame = { aside: number; dt: number; t: number; still: boolean; step: number; u: number; x: number; y: number; ceil: number; head: (who: number) => [number, number] | null };

/** Runs the block inside `pin`. sizes: the window or the type has changed. ask: somebody at the table was pointed at.
    draw: one frame; it gives back who of the crew is being introduced now (nobody while the block is away). */
export function runIntro(pin: HTMLElement) {
  const box = pin.querySelector<HTMLElement>('.rtIntro');
  if (!box) return null;
  const line = INTRO === 'line', get = (s: string) => box.querySelector<HTMLElement>(s)!;
  const lead = pin.querySelector<SVGSVGElement>('.rtLead'), path = lead?.querySelector('path'), dot = lead?.querySelector('circle');
  const count = get('.rtIntroCount'), name = get('.rtIntroName'), words = get(line ? '.rtIntroDoes' : '.rtIntroSays p'), text = get(line ? '.rtIntroText' : '.rtIntroSays');
  const tags = [...box.querySelectorAll<HTMLElement>('.rtIntroTags li')], next = box.querySelector<HTMLElement>('.rtIntroNext'), face = box.querySelector<HTMLImageElement>('.rtIntroRow img');
  const ac = new AbortController(), on = { signal: ac.signal };
  /* role: whose turn; shown: who is written; since: when the turn began; held: when the visitor last chose; over: the pointer is on the block;
     was: how far aside the table was a frame ago; drawn: how much of the thin line is there; high: how tall the block is, and nameAt: the
     middle of the name's first line, from its top */
  let role = 0, shown = 0, since = 0, held = -99, over = false, now = 0, was = 0, drawn = 0, step0 = -1, stale = true, high = 0, nameAt = 0;

  const write = (i: number) => {
    const r = ROLES[i];
    count.textContent = `${no(i)} / ${no(N - 1)}`;
    name.textContent = r.name; name.classList.toggle('long', r.name.length > 18);   /* a long name is set smaller, and takes two lines */
    words.textContent = line ? r.does : r.says;
    tags.forEach((li, j) => { li.textContent = r.tags[j]; });
    if (next) { next.firstElementChild!.textContent = ROLES[(i + 1) % N].name; next.setAttribute('aria-label', 'Next: ' + ROLES[(i + 1) % N].name); }
    if (face) face.src = faceOf(r);
    shown = i;
  };
  const to = (i: number, by: boolean) => { role = (i % N + N) % N; since = now; if (by) held = now; };
  box.addEventListener('click', e => { const b = (e.target as Element).closest<HTMLElement>('[data-go]'); if (b) to(role + +b.dataset.go!, true); }, on);
  box.addEventListener('pointerenter', () => { over = true; }, on);
  box.addEventListener('pointerleave', () => { over = false; }, on);
  box.addEventListener('focusin', () => { held = now; }, on);
  const again = () => { stale = true; };                      /* the page's type has come: the words are another height */
  document.fonts.addEventListener('loadingdone', again);

  /* The keys never move under the pointer: the block stands on its foot, and the words over the keys are as tall as they are.
     The bubble keeps the height of its longest line instead, so that it is one bubble for all six */
  const size = () => { high = box.offsetHeight; nameAt = name.offsetTop + (parseFloat(getComputedStyle(name).lineHeight) || name.offsetHeight) / 2; };
  const fit = () => {
    if (!line) {
      const mine = shown;
      text.style.minHeight = '';
      let tall = 0;
      ROLES.forEach((_, i) => { write(i); tall = Math.max(tall, text.offsetHeight); });
      write(mine);
      text.style.minHeight = `${tall}px`;
    }
    size(); stale = false;
  };

  return {
    sizes: again,
    ask(who: number) {
      const i = ROLES.findIndex(r => r.who.includes(who));
      if (i < 0) return;
      if (i !== role) to(i, true); else held = now;
    },
    draw({ aside, dt, t, still, step, u, x, y, ceil, head }: Frame): readonly number[] {
      now = t;
      if (!aside) {                                           /* the table is in the middle: the block is away, and starts again with the first */
        if (was) { was = 0; role = 0; drawn = 0; step0 = -1; held = -99; box.style.visibility = 'hidden'; if (lead) lead.style.visibility = 'hidden'; }
        return NOBODY;
      }
      if (stale) fit();
      if (!was) since = t;
      was = aside;
      /* whose turn: the next comes by itself, unless the visitor is choosing; with nothing moving by itself, the scroll turns the page */
      if (still) { if (step !== step0) { step0 = step; role = step; } }
      else if (aside > .98 && !over && t - held > REST && t - since > TURN) to(role + 1, false);
      if (role !== shown) {
        write(role); size(); drawn = 0;
        if (!still) (line ? text : words).animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.22,1,.36,1)' });
      }
      /* it comes in once the table is nearly there: until then the one at the table's right end still stands where the words go */
      const f = clamp((aside - .86) / .14);
      box.style.visibility = f ? 'visible' : 'hidden';
      if (f) { box.style.opacity = String(f); box.style.transform = `translate(${(x + (1 - brake(f)) * 28 * u).toFixed(1)}px,${(y - high).toFixed(1)}px)`; }
      if (lead && path && dot) {
        /* the thin line: from the top of their head up to a level over everybody's head, across, and down a slope to the name.
           Somebody who stands under the slope already goes straight up to the name's level */
        const r = ROLES[role], h = f ? head(r.from ?? r.who[0]) : null;
        let d = '', at = [0, 0];
        if (h) {
          const hx = h[0], hy = Math.max(h[1] - 7 * u, ceil), ex = x - 16 * u, ey = y - high + nameAt, knee = ex - 26 * u, fall = ey - ceil, p = (v: number) => v.toFixed(1);
          const bend = Math.min(14 * u, knee - hx);
          if (fall > 0 && hx < knee - fall - 12 * u) d = `M${p(hx)} ${p(hy)}V${p(ceil)}H${p(knee - fall)}L${p(knee)} ${p(ey)}H${p(ex)}`;
          else if (bend > 0 && hy > ey + bend) d = `M${p(hx)} ${p(hy)}V${p(ey + bend)}L${p(hx + bend)} ${p(ey)}H${p(ex)}`;
          at = [hx, hy];
        }
        lead.style.visibility = d ? 'visible' : 'hidden';
        if (d) {
          drawn = still ? 1 : Math.min(1, drawn + dt / .55);
          path.setAttribute('d', d); path.style.strokeDashoffset = (1 - smooth(drawn)).toFixed(3);
          dot.setAttribute('cx', at[0].toFixed(1)); dot.setAttribute('cy', at[1].toFixed(1));
          lead.style.opacity = String(f);
        }
      }
      return f ? ROLES[role].who : NOBODY;
    },
    stop() {
      ac.abort(); document.fonts.removeEventListener('loadingdone', again);
      box.style.visibility = box.style.opacity = box.style.transform = text.style.minHeight = '';
      if (lead) lead.style.visibility = lead.style.opacity = '';
    }
  };
}
