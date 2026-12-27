/* What the visitor is asked at the meeting table before the link. The first room asked everybody for the same thing
   ("Paste your product here"). Now it asks two things, one after the other, as the product's own first steps do:
     1  who are you creating for?   on my own / an agency / our own brand
     2  what are we promoting?      a product (a thing you can hold) / an app / a person
   Two ways, by the address (local preview only, like the story itself):
     (nothing)   the crew asks, the table shows the answers. One of the crew puts the question in a speech bubble over
                 its own head; the lamp in the middle of the table throws three answers into the air over the wood, as
                 a hologram: three keys of light and glass, each with a small picture and a word, a fan of light under
                 them (Yiru: not over the heads, that place is given up; in the middle of the table, with the feel of
                 a holographic projection, Apple design). The visitor presses one: it turns solid, black with its
                 word in lime, the other two go out like a line of light, and it sinks back into the lamp. Then the
                 other side of the table asks the second question, and its answers are things, not words (Yiru: one
                 in the middle stands out, the two beside it are faded, any of them can be brought to the middle;
                 three free-standing things, the ones made for the product's own three cards): the lamp holds one of
                 them up large in the gap between the two who sit behind it, and the other two stand small and faint
                 on the wood either side. A press on one of those two brings it to the middle (the two change
                 places); a press on the one in the middle, or on the key under the lamp that carries its name,
                 chooses it. The first answer stays beside that key as a small round chip, which asks it again.
                 When both are answered the lamp shows
                 what was chosen instead: what is promoted stands on it as a thing of silver wire (the paper clip, a
                 phone, a face), who it is for stands beside it, and the sheet opens with only the link left to ask.
                 What stands on the table is also the way on and back: the thing on the lamp opens the sheet again,
                 the one beside it asks the first question again.
     ?who=sheet  the table keeps its one pane; the sheet it opens asks both first
     ?who=0      as before: one pane, one sheet for everybody
   Nothing stands in front of anybody: the bubble is in the band over the heads where the crew always speaks, the keys
   are low and keep to the table top, the thing the lamp holds up stands in the gap between two heads (where Yiru drew
   it), and what stands there afterwards is thin wire. (Tried before: three tall glass
   panes over the table, which hid the back row and read as a form; then the answers as buttons over three heads,
   which was the wrong place for them.)
   Either way the sheet is the engine's own ("what should 2mv promote?"): its link field, its buttons and what they do
   stay. Here it shows both answers, where they can still be changed, and its field asks for the link that goes with them.
   The words are in WHOS, KINDS and ROUNDS. Styles: table-pick.css.
   (Not the section "Who are you creating for?" further down the page: that is Audience.tsx.) */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent as KeyPress } from 'react';
import { createPortal } from 'react-dom';
import { M } from '../../media';
import { calm } from '../hero/clock';
import { useJump } from './Holo';
import { CLIP } from './Yours';
import './table-pick.css';

const asked = new URLSearchParams(location.search).get('who');
export const WHO: 'panes' | 'sheet' | 'off' = !import.meta.env.DEV || asked === '0' || asked === 'off' ? 'off' : asked === 'sheet' ? 'sheet' : 'panes';

export type Who = 'solo' | 'agency' | 'brand';
export type Kind = 'product' | 'app' | 'person';
/** An answer: its name, on its key at the table and in the sheet (the page's own words for the three, as in
    Audience.tsx), the small line picture on its key (icon: the inside of a 16 x 16 svg), and the thing that stands
    for it on the table once the questions are answered. All six things are bent from the same silver wire: the
    product keeps the paper clip that travels through the rooms, the others are renders made to go with it. foot: how
    far down its square picture the thing stands (0-1). */
type Answer<T> = { id: T; name: string; icon: string; art: string; foot: number };
export const WHOS: Answer<Who>[] = [
  { id: 'solo', name: 'On my own', icon: '<circle cx="8" cy="5.3" r="2.6"/><path d="M2.9 13.9c.5-2.6 2.5-4.1 5.1-4.1s4.6 1.5 5.1 4.1"/>', art: M + 'thing-me.webp', foot: .816 },
  { id: 'agency', name: 'Agency', icon: '<rect x="2" y="5" width="12" height="8.5" rx="2"/><path d="M5.8 5V4a1.4 1.4 0 0 1 1.4-1.4h1.6A1.4 1.4 0 0 1 10.2 4v1M2 8.9h12"/>', art: M + 'thing-case.webp', foot: .786 },
  { id: 'brand', name: 'Our brand', icon: '<path d="M3.6 14.2V2.4M3.6 3h8.4l-2 3 2 3H3.6"/>', art: M + 'thing-flag.webp', foot: .815 }
];
/* link: what the sheet's field asks for. pic: its picture on the sheet's card. There each kind is a soft rubber toy
   (Yiru: another kind of representative than the wire): the page's own rubber duck for a product, and a phone and a
   little person rendered to go with it (the same rubber, the same light, the duck's bead eyes).
   title, obj: its name and its thing when the table asks (the product's own words for its three cards, and the three
   things made for them: the headphones, a phone that shows the crew, the bird that wears the headphones). The
   headphones and the bird are cut out and fill their pictures; the phone is only its screen, and its case is drawn
   round it (table-pick.css). w, h: how large the thing is when the lamp holds it up, in hundredths of the room's width. */
export const KINDS: (Answer<Kind> & { link: string; pic: string; title: string; obj: string; w: number; h: number })[] = [
  { id: 'product', name: 'A product', icon: '<path d="M8 1.8 13.6 5v6L8 14.2 2.4 11V5L8 1.8ZM2.7 5.2 8 8.1l5.3-2.9M8 8.1v5.8"/>', art: CLIP, foot: .9, link: 'product', pic: M + 'duck.png', title: 'Physical products', obj: M + 'pick-headphones.webp', w: 7.7, h: 8.8 },
  { id: 'app', name: 'An app', icon: '<rect x="4.1" y="1.7" width="7.8" height="12.6" rx="2.1"/><path d="M7.1 11.8h1.8"/>', art: M + 'thing-phone.webp', foot: .833, link: 'app', pic: M + 'kind-app.webp', title: 'Digital experiences', obj: M + 'pick-phone.webp', w: 4.58, h: 9.5 },
  { id: 'person', name: 'A person', icon: '<circle cx="8" cy="8" r="6.1"/><path d="M5.5 9.5c.6.9 1.4 1.4 2.5 1.4s1.9-.5 2.5-1.4M6 6.4v.3M10 6.4v.3"/>', art: M + 'thing-face.webp', foot: .801, link: 'profile', pic: M + 'kind-person.webp', title: 'Personal brands', obj: M + 'pick-avatar.webp', w: 7.78, h: 8.6 }
];
/** The two questions and who puts each, by the crew's numbers (data-who): the Brain asks the first, the Scriptwriter
    across the lamp the second. */
export const ROUNDS = [
  { ask: 'Who are you creating for?', host: 0 },
  { ask: 'What are we promoting?', host: 5 }
];
/** The words in the sheet's field: whose link, and to what. */
function fieldFor(who: Who, kind: Kind) {
  const { link } = KINDS.find(k => k.id === kind)!;
  const whose = who === 'agency' ? 'your client’s' : who === 'brand' && kind === 'person' ? 'a' : 'your';
  return { hint: `paste ${whose} ${link} link`, label: link[0].toUpperCase() + link.slice(1) + ' link' };
}

const Tick = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m4.2 8.4 2.5 2.5 5.1-5.6" /></svg>
);
/** The picture on a button, drawn in line like the page's other small pictures. */
const Line = ({ path }: { path: string }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: path }} />
);

/* how long the pressed key is looked at before it is gone (table-pick.css lets it sink at the end of this), how long
   the things take to come up on the table before the sheet opens, how often one of the keys asks to be pressed, and
   how long the table is quiet after a hop while the one who hopped says its line (the engine's 2.65 s) */
const HOLD = 460, RISE = 600, NUDGE = 2300, QUIET = 2650;

/** Where the question's bubble stands: over its speaker (x, a percentage of the room), and leaning inwards near a wall
    so that it stays in the room. Its tail keeps pointing at the speaker. */
const over = (x = 50) => ({ '--x': x, '--t': 50 + Math.max(-38, Math.min(38, x > 78 ? (x - 78) * 2.2 : x < 22 ? (x - 22) * 2.2 : 0)) }) as CSSProperties;

/** The crew asks; the lamp shows the answers, and afterwards what was chosen. All of it is laid over the room beside the
    engine's own button (.tableLink), which is put away: the engine still says through it when the table can be used,
    and this follows. */
function Table({ who, kind, setWho, setKind, open, shut }: { who: Who | null; kind: Kind | null; setWho: (who: Who) => void; setKind: (kind: Kind) => void; open: () => void; shut: number }) {
  const stage = useRef<HTMLDivElement>(null), clip = useJump(), still = useMemo(calm, []);
  const [round, setRound] = useState<number | null>(0);        /* the question that is up; none once both are answered */
  const [right, setRight] = useState<number | null>(null);     /* the key that was pressed, while it is still up */
  /* the second question's three things: which stands left of the lamp, which the lamp holds up, which stands right
     (numbers in KINDS); and how often two of them have changed places since the question came up */
  const [order, setOrder] = useState([0, 1, 2]), [turns, setTurns] = useState(0);
  const [lit, setLit] = useState(KINDS.find(k => k.id === kind) ?? KINDS[0]);   /* what stands on the lamp: the clip, until something else is being promoted */
  const [seats, setSeats] = useState<Record<number, number>>({});   /* where each of the crew sits: x, a percentage of the room */
  const timers = useRef<number[]>([]), keys = useRef(false), measure = useRef(() => {}), up = useRef(round);
  const pressed = useRef(-1e9);                                /* when a key or the chip was last pressed */
  up.current = round;
  const later = (run: () => void, ms: number) => { timers.current.push(window.setTimeout(run, ms)); };
  /* the sheet, a moment after the last answer: not if a question was put up again meanwhile, the sheet is open already, or the table has been left */
  const then = () => { if (up.current === null && !stage.current?.closest('[inert]')) open(); };
  /* a click on a seat is how the engine lets one of the crew speak out of turn: here it is only wanted for the hop that goes with it */
  const hop = (id: number) => stage.current?.closest('.room')?.querySelector<HTMLElement>(`.member[data-who="${id}"]`)?.click();

  useLayoutEffect(() => {
    const el = stage.current!, room = el.closest<HTMLElement>('.room')!, link = el.parentElement!.querySelector<HTMLElement>('.tableLink')!;
    link.classList.add('whoOff');
    measure.current = () => {
      const box = el.getBoundingClientRect(), next: Record<number, number> = {};
      if (!box.width) return;
      room.querySelectorAll<HTMLElement>('.member').forEach(m => {
        const r = (m.querySelector('img') ?? m).getBoundingClientRect();
        next[+m.dataset.who!] = Math.round((r.left + r.width / 2 - box.left) / box.width * 1000) / 10;
      });
      setSeats(old => (Object.keys(next).every(k => Math.abs((old[+k] ?? -99) - next[+k]) < .3) ? old : next));
    };
    const follow = () => {
      if (el.style.opacity !== link.style.opacity) el.style.opacity = link.style.opacity;
      if (el.inert !== link.inert) { el.inert = link.inert; measure.current(); }
    };
    const watch = new MutationObserver(follow), size = new ResizeObserver(() => measure.current());
    watch.observe(link, { attributes: true, attributeFilter: ['style', 'inert'] });
    size.observe(el);
    follow();
    measure.current();
    return () => { watch.disconnect(); size.disconnect(); link.classList.remove('whoOff'); timers.current.forEach(clearTimeout); };
  }, []);

  /* while a question is up the crew's own lines wait: the one who asks would speak over its own question. They come
     back a moment after the last answer: the one who hopped for it is still saying a line of its own (the engine's hop, QUIET) */
  useLayoutEffect(() => {
    const room = stage.current!.closest('.room')!;
    if (round !== null) { room.classList.add('whoAsking'); return; }
    /* plain time from the hop (HOLD ago, with motion). Under an open sheet, or out of sight, the engine stands still
       and the bubble with it, so the lines stay hidden. The hop's line began before the sheet opened, with or without
       motion, and the engine's clock is absolute: when it runs again an old line goes out with the first frame, and one
       that is not over yet is covered by the plain time */
    let end = performance.now() + QUIET - (still ? 0 : HOLD);
    const id = window.setInterval(() => {
      const t = performance.now();
      if (document.hidden || document.querySelector('dialog[open]')) { end = Math.max(end, t + 350); return; }
      if (t < end) return;
      clearInterval(id);
      /* a line may be half said by now: it comes in softly (whoBack, table-pick.css), not all at once */
      room.classList.replace('whoAsking', 'whoBack');
      later(() => room.classList.remove('whoBack'), 400);
    }, 100);
    return () => clearInterval(id);
  }, [round]);
  useEffect(() => () => document.querySelector('#tour .room:is(.whoAsking,.whoBack)')?.classList.remove('whoAsking', 'whoBack'), []);

  /* the sheet has been closed: there both answers can be given or changed, so the table asks what is still open */
  useEffect(() => { if (shut) setRound(who && kind ? null : who ? 1 : 0); }, [shut]);

  /* what is promoted has changed. While a question is up the lamp shows the keys, and the thing simply is the new one
     when it next comes up. Changed in the sheet, with the thing standing on the lamp: the wire bends itself into the new
     thing. It draws itself together into a rod, the picture changes while it is one, and it springs open */
  useEffect(() => {
    const next = KINDS.find(k => k.id === kind) ?? KINDS[0], img = clip.current;
    if (!img || next === lit) return;
    if (still || up.current !== null || !img.offsetParent) { setLit(next); return; }
    img.animate([{ scale: '1 1', rotate: '0deg' }, { scale: '.07 1.1', rotate: '0deg', offset: .26 }, { scale: '.07 1.1', rotate: '-5deg', offset: .34 }, { scale: '.07 1.1', rotate: '4deg', offset: .42 }, { scale: '.07 1.1', rotate: '0deg', offset: .5 }, { scale: '1.14 .92', rotate: '0deg', offset: .76 }, { scale: '1 1', rotate: '0deg' }], { duration: 560, easing: 'cubic-bezier(.3,.6,.4,1)' });
    const id = window.setTimeout(() => setLit(next), 560 * .38);
    return () => clearTimeout(id);                             /* changed again before the picture did: the next bend starts from what is still there */
  }, [kind]);

  /* the second question comes up: the lamp holds up what was chosen before, if anything was (it can be asked again
     after the sheet), and otherwise the one in the middle. Before the first picture of it, so nothing is seen to move */
  useLayoutEffect(() => {
    if (round !== 1) return;
    const i = KINDS.findIndex(k => k.id === kind);
    setOrder(i === 0 ? [1, 0, 2] : i === 2 ? [0, 2, 1] : [0, 1, 2]);
    setTurns(0);
  }, [round]);

  /* a new question: whoever answered with the keyboard goes on with the keyboard (the second: at the thing the lamp holds up) */
  useEffect(() => {
    if (keys.current && round !== null) stage.current!.querySelector<HTMLElement>(round ? '.whoObj[data-at=m]' : '.whoKey')?.focus({ preventScroll: true });
    keys.current = false;
  }, [round]);

  /* until one is pressed, the three keys take turns coming forward a little, as if the light breathed through them;
     of the three things, the two on the wood take turns with a small hop: they are the ones that can be brought up */
  useEffect(() => {
    if (round === null || right !== null || still) return;
    let i = -1, run: Animation | undefined;
    const id = window.setInterval(() => {
      const el = stage.current!, box = el.getBoundingClientRect();
      /* not while the room is put away, the sheet is open, the page is out of sight, or the visitor is at the keys */
      if (el.closest('[inert]') || document.querySelector('dialog[open]') || document.hidden || box.right < 0 || box.left > innerWidth || box.bottom < 0 || box.top > innerHeight
        || el.querySelector('.whoKeys:hover,.whoKeys :focus-visible,.whoObj:hover,.whoObj:focus-visible')) return;
      measure.current();
      if (round) {
        const beside = el.querySelectorAll<HTMLElement>('.whoObj:not([data-at=m]) .whoPic');
        i = (i + 1) % 2;
        run = beside[i]?.animate([{ translate: '0 0' }, { translate: '0 -.34em', offset: .38 }, { translate: '0 0' }], { duration: 560, easing: 'cubic-bezier(.3,.6,.4,1)' });
        return;
      }
      i = (i + 1) % 3;
      run = el.querySelectorAll<HTMLElement>('.whoKey')[i]?.animate([{ translate: '0 0', scale: 1 }, { translate: '0 -.14em', scale: 1.03, offset: .4 }, { translate: '0 0', scale: 1 }], { duration: 620, easing: 'cubic-bezier(.3,.6,.4,1)' });
    }, NUDGE);
    return () => { clearInterval(id); run?.cancel(); };          /* pressed in the middle of it: the key's own pressed look is not held up */
  }, [round, right]);

  /* a hologram has depth: under a mouse the keys turn a little towards it, and their words stand off the glass
     (--px, --py: where the pointer is from the lamp, -1 to 1) */
  useEffect(() => {
    const el = stage.current!, room = el.closest<HTMLElement>('.room')!;
    if (still) return;
    let frame = 0, x = 0, y = 0;
    const set = () => { frame = 0; el.style.setProperty('--px', x.toFixed(3)); el.style.setProperty('--py', y.toFixed(3)); };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const box = room.getBoundingClientRect();
      x = Math.max(-1, Math.min(1, ((e.clientX - box.left) / box.width - .5) * 2));
      y = Math.max(-1, Math.min(1, ((e.clientY - box.top) / box.height - .62) * 2.6));
      frame ||= requestAnimationFrame(set);
    };
    const leave = () => { x = y = 0; frame ||= requestAnimationFrame(set); };
    room.addEventListener('pointermove', move);
    room.addEventListener('pointerleave', leave);
    return () => { room.removeEventListener('pointermove', move); room.removeEventListener('pointerleave', leave); cancelAnimationFrame(frame); };
  }, []);

  const pick = (i: number, byKey = false) => {
    /* one press at a time, also without motion, where nothing shows the hold: the second click of a double click
       would answer the next question, whose keys come up under the same pointer */
    const t = performance.now();
    if (round === null || right !== null || t - pressed.current < HOLD) return;
    pressed.current = t;
    const n = round, last = n === 1 || !!kind;                 /* nothing is left to ask: the sheet is next */
    keys.current = byKey;                                      /* a click's detail is 0 when a key or a screen reader made it */
    if (n) setKind(KINDS[i].id); else setWho(WHOS[i].id);
    setRight(i);
    hop(ROUNDS[n].host);
    /* the key has been seen as pressed and has gone back into the lamp: the next question, or what was chosen comes up
       on the table and the sheet opens over it */
    const on = () => {
      setRight(null);
      setRound(last ? null : 1);
      if (last) later(then, still ? HOLD : RISE);               /* never in the click itself: the lamp takes the focus, and is only there once this is drawn */
    };
    if (still) on(); else later(on, HOLD);
  };
  /* one of the two things on the wood is pressed: it and the one the lamp holds up change places, the third stays.
     One press at a time here too (the same clock as pick): the second click of a double click comes down on the thing
     that has just taken this place, and would send it straight back up, or choose it */
  const turn = (i: number) => {
    const t = performance.now();
    if (round !== 1 || right !== null || t - pressed.current < HOLD) return;
    pressed.current = t;
    setOrder(old => { const at = old.indexOf(i), next = [...old]; [next[at], next[1]] = [next[1], next[at]]; return next; });
    setTurns(n => n + 1);
  };
  /* a question is put again: by the thing beside the lamp, or by the chip beside the keys */
  const again = (n: number, byKey: boolean) => {
    const t = performance.now();
    if (t - pressed.current < HOLD) return;
    pressed.current = t;
    if (round !== n) keys.current = byKey;
    setRound(n);
  };

  const ask = round === null ? null : ROUNDS[round];
  const mine = WHOS.find(w => w.id === who), thing = KINDS.find(k => k.id === kind), held = KINDS[order[1]];
  const foot = (a: { foot: number }) => ({ '--foot': a.foot }) as CSSProperties;
  /* a held key repeats its press: only the first one counts */
  const once = (e: KeyPress) => { if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault(); };
  /* the first answer, kept beside the second question: it asks the first again */
  const chip = mine && (
    <button type="button" className="whoChip" disabled={right !== null} aria-label={`${ROUNDS[0].ask} ${mine.name}. Change`} onClick={e => again(0, e.detail === 0)}><Line path={mine.icon} /></button>
  );
  return (
    <div ref={stage} className={ask ? 'whoTalk asking' : 'whoTalk'}>
      {/* the lamp. While a question is up it shows the keys; afterwards what is promoted stands on it, which is also the
          way to the sheet, and left of it who it is for */}
      <div className="whoStage">
        <i className="hoSpill" /><i className="hoPad" /><i className="hoBeam" />
        <button type="button" className={mine && !ask ? 'whoKept on' : 'whoKept'} disabled={!mine || !!ask} aria-label={mine && `${ROUNDS[0].ask} ${mine.name}. Change`} onClick={e => again(0, e.detail === 0)}>
          <img src={(mine ?? WHOS[0]).art} style={foot(mine ?? WHOS[0])} alt="" draggable={false} />
          <i className="whoDot"><Tick /></i>
        </button>
        {/* one picture, always there, seen or not: it is where the traveller jumps from (Holo.tsx) */}
        <button type="button" className="whoLit" disabled={!!ask} aria-hidden={ask ? true : undefined} aria-haspopup="dialog" aria-label={thing ? `${thing.name}. Paste your link` : 'Paste your link'} onClick={open}>
          <img ref={clip} src={lit.art} style={foot(lit)} alt="" draggable={false} />
        </button>
        {ask && round === 0 && (
          <div className="whoHolo" key={round} role="group" aria-labelledby="whoAsk">
            <i className="whoFan" />
            <div className="whoKeys">
              {WHOS.map((a, i) => (
                <button key={a.id} type="button" className={right === i ? 'whoKey yes' : right !== null ? 'whoKey no' : 'whoKey'} style={{ '--i': i } as CSSProperties}
                  aria-pressed={right === i} onClick={e => pick(i, e.detail === 0)} onKeyDown={once}>
                  {/* its picture; a tick takes its place when it is the one pressed */}
                  <span className="whoIco"><Line path={a.icon} /><Tick /></span><b>{a.name}</b>
                </button>
              ))}
            </div>
          </div>
        )}
        {/* the second question: three things. They keep their order here, whichever the lamp holds up (data-at: left
            of the lamp, in the middle, right of it), so each one moves to its new place and the focus stays on the one
            that was pressed: pressed again, it is chosen */}
        {ask && round === 1 && (
          <div className={right === null ? 'whoHolo whoPick' : 'whoHolo whoPick done'} key={round} role="group" aria-labelledby="whoAsk">
            <i className="whoRay" /><i className="whoGlow" data-at="l" /><i className="whoGlow" data-at="r" />
            {KINDS.map((k, i) => {
              const at = order.indexOf(i), on = at === 1;
              return (
                <button key={k.id} type="button" className={right === null ? 'whoObj' : on ? 'whoObj yes' : 'whoObj no'} data-at={'lmr'[at]} data-kind={k.id}
                  style={{ '--w': k.w, '--h': k.h, '--n': i } as CSSProperties} aria-label={on ? `${k.title}. Choose` : `Show ${k.title}`}
                  onClick={e => (on ? pick(i, e.detail === 0) : turn(i))} onKeyDown={once}>
                  <span className="whoPic"><img src={k.obj} alt="" draggable={false} /></span>
                </button>
              );
            })}
            {/* under the lamp: the name of the one it holds up, a key that chooses it. For a pointer only: the thing
                itself is the button that a keyboard and a screen reader get, with the same name */}
            <div className="whoKeys whoUnder">
              {chip}
              <button key={held.id} type="button" className={'whoKey whoName' + (turns ? ' swap' : '') + (right === null ? '' : ' yes')} style={{ '--i': 3 } as CSSProperties}
                tabIndex={-1} aria-hidden="true" onClick={() => pick(order[1])}>
                {/* (a word to a span: where the room is narrow the name stands in two lines, table-pick.css) */}
                <span className="whoIco"><Tick /></span><b>{held.title.split(' ').map((word, n) => <span key={word}>{n ? ' ' : ''}{word}</span>)}</b>
              </button>
            </div>
          </div>
        )}
      </div>
      {ask && <p id="whoAsk" key={round} className="whoSay" style={over(seats[ask.host])}>{ask.ask}</p>}
    </div>
  );
}

/** Both answers in the sheet: they can still be changed there, and in ?who=sheet they are asked there first. */
function Answers({ who, kind, pickWho, pickKind }: { who: Who | null; kind: Kind | null; pickWho: (who: Who) => void; pickKind: (kind: Kind) => void }) {
  return (
    <>
      <div className="whoFor" role="group" aria-label={ROUNDS[0].ask}>
        {WHOS.map(w => <button key={w.id} type="button" aria-pressed={who === w.id} onClick={() => pickWho(w.id)}>{w.name}</button>)}
      </div>
      <div className="whoSet" role="group" aria-label={ROUNDS[1].ask}>
        {KINDS.map(k => (
          <button key={k.id} type="button" className="whoCard" data-kind={k.id} aria-pressed={kind === k.id} onClick={() => pickKind(k.id)}>
            <span className="whoThing"><img src={k.pic} alt="" draggable={false} /></span>
            <b>{k.name}</b>
            <i className="whoDot"><Tick /></i>
          </button>
        ))}
      </div>
    </>
  );
}

const part = (name: string) => Object.assign(document.createElement('div'), { className: name });

export default function TablePick({ panes }: { panes: boolean }) {
  const [who, setWho] = useState<Who | null>(null), [kind, setKind] = useState<Kind | null>(null), [layer, setLayer] = useState<Element | null>(null);
  const [shut, setShut] = useState(0);                         /* how often the sheet has been closed */
  /* two parts that are put into the sheet each time it opens: the engine empties the sheet when it closes */
  const cards = useMemo(() => part('whoCards'), []), fold = useMemo(() => { const f = part('whoFold'); f.append(part('')); return f; }, []);
  const now = useRef({ who, kind });
  now.current = { who, kind };

  useLayoutEffect(() => setLayer(document.querySelector('#tour .r0 .layer')), []);

  /* the sheet's field asks for what was chosen; until both questions are answered it stays folded away */
  const suit = (focus = false) => {
    const box = document.querySelector<HTMLElement>('#lightbox')!, field = box.querySelector<HTMLInputElement>('.newLink input');
    if (!cards.isConnected || !field) return;
    const { who, kind } = now.current, words = who && kind && fieldFor(who, kind);
    box.dataset.who = words ? who + ' ' + kind : '';
    fold.inert = !words;
    if (!words) return;
    field.placeholder = words.hint;
    field.setAttribute('aria-label', words.label);
    box.querySelector('.newLink button')?.setAttribute('aria-label', 'Start free with ' + words.hint.slice(6));
    if (focus) field.focus({ preventScroll: true });
  };

  useEffect(() => {
    const box = document.querySelector<HTMLDialogElement>('#lightbox')!;
    const dress = () => {
      const title = box.querySelector('h3'), form = box.querySelector('.newLink'), more = box.querySelector('.hire');
      if (!title || !form) return;
      box.classList.add('whoSheet');
      fold.firstElementChild!.replaceChildren(...[form, more].filter(n => n !== null));
      title.after(cards, fold);
      suit(true);
      /* the engine has put the caret in the field; while there is still something to answer the field is out of reach */
      if (fold.inert) box.querySelector<HTMLElement>(now.current.who ? '.whoCard' : '.whoFor button')?.focus({ preventScroll: true });
    };
    const watch = new MutationObserver(() => { if (box.matches('.newProject.studioSheet') && !cards.isConnected) dress(); });
    watch.observe(box, { childList: true });
    /* the engine refuses a bad link with "Enter a product link…": say which link, when it is not a product's */
    const refused = (e: Event) => {
      const field = e.target as HTMLInputElement, { who, kind } = now.current;
      if (!cards.isConnected || !who || !kind || kind === 'product' || !field.matches?.('.newLink input') || !field.validity.customError) return;
      field.setCustomValidity(kind === 'app' ? 'Enter an app link, like example.com/app.' : 'Enter a profile link, like example.com/you.');
    };
    box.addEventListener('invalid', refused, true);
    /* closed: the engine gives the focus back to its own button, which is put away here; the thing on the lamp stands in for it */
    const closed = () => {
      if (!box.dataset.who && !box.classList.contains('whoSheet')) return;
      delete box.dataset.who;
      setShut(n => n + 1);
      const lamp = document.querySelector<HTMLElement>('#tour .whoLit');
      if (lamp && (document.activeElement === document.body || document.activeElement?.matches('.tableLink'))) lamp.focus({ preventScroll: true });
    };
    box.addEventListener('close', closed);
    return () => { watch.disconnect(); box.removeEventListener('close', closed); box.removeEventListener('invalid', refused, true); };
  }, []);

  /* in the room: both are answered, and the engine's own button opens the sheet */
  const fromTable = () => {
    const box = document.querySelector<HTMLDialogElement>('#lightbox');
    if (box?.open) return;
    /* the button that was answered with is gone, and the focus with it: the lamp takes it, so that the sheet (and the canvas after it) give it back there */
    layer?.querySelector<HTMLElement>('.whoLit')?.focus({ preventScroll: true });
    layer?.querySelector<HTMLElement>('.tableLink')?.click();
  };
  const inSheet = (answer: { who?: Who; kind?: Kind }) => {
    if (answer.who) setWho(answer.who);
    if (answer.kind) setKind(answer.kind);
    now.current = { ...now.current, ...answer };
    /* the caret goes to the field when the field comes up, not each time an answer is changed after that */
    suit(fold.inert);
  };

  return (
    <>
      {panes && layer && createPortal(<Table who={who} kind={kind} setWho={setWho} setKind={setKind} open={fromTable} shut={shut} />, layer)}
      {createPortal(<Answers who={who} kind={kind} pickWho={who => inSheet({ who })} pickKind={kind => inSheet({ kind })} />, cards)}
    </>
  );
}
