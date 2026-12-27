/* What the visitor is asked at the meeting table before the link. The first room asked everybody for the same thing
   ("Paste your product here"). Now it asks two things, one after the other, as the product's own first steps do:
     1  who are you creating for?   on my own / an agency / our own brand
     2  what are we promoting?      a product (a thing you can hold) / an app / a person
   Two ways, by the address (local preview only, like the story itself):
     (nothing)   the crew asks. One of them puts the question in a speech bubble, three others each hold up a guess
                 over their own head, as a button (Yiru: the idea is good, but make them buttons), and the visitor
                 taps the one who got it right. The first answer comes down out of its
                 button as a small thing of silver wire and stands on the table by the lamp. Then the other side of the
                 table asks the second question: its answer is what stands on the lamp, where the paper clip has stood
                 from the start, and the wire bends itself into it. Then the sheet opens, with only the link left to ask.
                 What stands on the table is also the way on and back: the thing on the lamp opens the sheet at any
                 time (it asks whatever is still open), the one beside it asks the first question again.
     ?who=sheet  the table keeps its one pane; the sheet it opens asks both first
     ?who=0      as before: one pane, one sheet for everybody
   Nothing stands in front of anybody: the bubble and the buttons are in the band over the heads where the crew always speaks, and what
   is on the table is thin wire. (Three glass panes over the table were tried first: they hid the back row and read as a form.)
   Either way the sheet is the engine's own ("what should 2mv promote?"): its link field, its buttons and what they do
   stay. Here it shows both answers, where they can still be changed, and its field asks for the link that goes with them.
   The words are in WHOS, KINDS and ROUNDS. Styles: table-pick.css.
   (Not the section "Who are you creating for?" further down the page: that is Audience.tsx.) */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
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
/** An answer: its name in the sheet, how one of the crew guesses it at the table, and the thing that stands for it.
    All six things are bent from the same silver wire: the product keeps the paper clip that travels through the rooms,
    the others are renders made to go with it. foot: how far down its square picture the thing stands (0-1). */
type Answer<T> = { id: T; name: string; guess: string; art: string; foot: number };
export const WHOS: Answer<Who>[] = [
  { id: 'solo', name: 'On my own', guess: 'Yourself?', art: M + 'thing-me.webp', foot: .816 },
  { id: 'agency', name: 'Agency', guess: 'Clients?', art: M + 'thing-case.webp', foot: .786 },
  { id: 'brand', name: 'Our brand', guess: 'Your brand?', art: M + 'thing-flag.webp', foot: .815 }
];
/* link: what the sheet's field asks for */
export const KINDS: (Answer<Kind> & { link: string })[] = [
  { id: 'product', name: 'A product', guess: 'A product?', art: CLIP, foot: .9, link: 'product' },
  { id: 'app', name: 'An app', guess: 'An app?', art: M + 'thing-phone.webp', foot: .833, link: 'app' },
  { id: 'person', name: 'A person', guess: 'A person?', art: M + 'thing-face.webp', foot: .801, link: 'profile' }
];
/** The two questions: who puts each and who guesses, by the crew's numbers (data-who), left to right. The Brain asks
    the first and the dog, the sloth and the bird guess; then the sloth asks and the green one, the Brain and the robot
    guess. Each of them has room for a bubble over its head. */
export const ROUNDS = [
  { ask: 'Who are you creating for?', host: 0, crew: [6, 5, 3] },
  { ask: 'What are we promoting?', host: 5, crew: [2, 0, 7] }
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

/* how long the right guess is looked at, how long its thing is in the air, how long the wire takes to bend, how often
   one of the three asks to be picked, and how long one of the crew speaks after a hop (the engine's 2.65 s) */
const HOLD = 340, FLY = 620, BEND = 560, NUDGE = 1700, QUIET = 2700;

/** Where a bubble stands: over its speaker (x, a percentage of the room), and leaning inwards near a wall so that it
    stays in the room. Its tail keeps pointing at the speaker. */
const over = (x = 50) => ({ '--x': x, '--t': 50 + Math.max(-38, Math.min(38, x > 78 ? (x - 78) * 2.2 : x < 22 ? (x - 22) * 2.2 : 0)) }) as CSSProperties;

/** A thing leaves the bubble that named it and comes down on the table. It goes over the heads and down through the
    gap between the two who sit behind the lamp (gate), then aside to its place: on its way it crosses nobody's face. */
function fly(host: HTMLElement, src: string, from: DOMRect, place: HTMLElement, foot: number, gate: { x: number; y: number } | null, done: () => void) {
  const box = host.getBoundingClientRect(), to = place.getBoundingClientRect(), side = place.querySelector('img')!.offsetWidth, img = Object.assign(document.createElement('img'), { src, className: 'whoFly', alt: '' });
  /* by its centre: from the bubble to where the one that will stand there has its centre (the picture is a square with
     the thing in its middle, its foot on the place's lower edge) */
  const a = { x: from.left + from.width / 2 - box.left, y: from.top + from.height / 2 - box.top }, z = { x: to.left + to.width / 2 - box.left, y: to.bottom - box.top - side * (foot - .5) };
  const small = Math.max(.3, from.height / side * 1.5), up = Math.min(box.height * .09, 60), n = (v: number) => v.toFixed(1);
  let go: Animation;
  if (gate && CSS.supports('offset-path', 'path("M0 0L1 1")')) {
    const g = { x: gate.x - box.left, y: gate.y - box.top };
    img.style.cssText = `left:0;top:0;width:${side}px;height:${side}px;offset-rotate:0deg;offset-path:path("M${n(a.x)} ${n(a.y)}C${n(a.x + (g.x - a.x) * .35)} ${n(a.y - up * 1.6)} ${n(g.x)} ${n(a.y - up * 1.2)} ${n(g.x)} ${n(g.y)}C${n(g.x)} ${n(g.y + (z.y - g.y) * .55)} ${n(z.x + (g.x - z.x) * .45)} ${n(z.y - (z.y - g.y) * .3)} ${n(z.x)} ${n(z.y)}")`;
    go = img.animate([
      { offsetDistance: '0%', scale: small, rotate: '-16deg', opacity: 0, easing: 'cubic-bezier(.25,.6,.5,1)' },
      { offsetDistance: '34%', scale: (small + 1) / 2, rotate: '10deg', opacity: 1, offset: .38, easing: 'cubic-bezier(.45,0,.75,.6)' },
      { offsetDistance: '100%', scale: 1, rotate: '0deg', opacity: 1 }
    ], { duration: FLY, fill: 'forwards' });
  } else {
    /* no path to follow (an older browser): up first, then straight down to its place */
    img.style.cssText = `left:${z.x - side / 2}px;top:${z.y - side / 2}px;width:${side}px;height:${side}px`;
    const dx = a.x - z.x, dy = a.y - z.y;
    go = img.animate([
      { transform: `translate(${dx}px,${dy}px) scale(${small}) rotate(-16deg)`, opacity: 0, easing: 'cubic-bezier(.2,.7,.4,1)' },
      { transform: `translate(${dx * .55}px,${dy * .62 - up}px) scale(${(small + 1) / 2}) rotate(9deg)`, opacity: 1, offset: .42, easing: 'cubic-bezier(.5,0,.85,.55)' },
      { transform: 'none', opacity: 1 }
    ], { duration: FLY });
  }
  host.append(img);
  go.onfinish = go.oncancel = () => { img.remove(); done(); };
}

/** The crew asks and guesses; the answers stand on the table. All of it is laid over the room beside the engine's own
    button (.tableLink), which is put away: the engine still says through it when the table can be used, and this follows. */
function Guess({ who, kind, setWho, setKind, open, shut }: { who: Who | null; kind: Kind | null; setWho: (who: Who) => void; setKind: (kind: Kind) => void; open: () => void; shut: number }) {
  const stage = useRef<HTMLDivElement>(null), clip = useJump(), still = useMemo(calm, []);
  const [round, setRound] = useState<number | null>(0);        /* the question that is up; none once both are answered */
  const [right, setRight] = useState<number | null>(null);     /* the guess that was right, while its bubble is still up */
  const [air, setAir] = useState(false);                       /* the first answer's thing is still in its bubble or on its way to the table */
  const [lit, setLit] = useState(KINDS.find(k => k.id === kind) ?? KINDS[0]);   /* what stands on the lamp: the clip, until something else is being promoted */
  const [seats, setSeats] = useState<Record<number, number>>({});   /* where each of the crew sits: x, a percentage of the room */
  const timers = useRef<number[]>([]), keys = useRef(false), measure = useRef(() => {});
  const later = (run: () => void, ms: number) => { timers.current.push(window.setTimeout(run, ms)); };
  const seat = (id: number) => stage.current?.closest('.room')?.querySelector<HTMLElement>(`.member[data-who="${id}"]`);
  /* a click on a seat is how the engine lets one of the crew speak out of turn: here it is only wanted for the hop that goes with it */
  const hop = (id: number) => seat(id)?.click();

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

  /* while a question is up the crew's own lines wait: their bubbles would stand where the guesses are. They come back
     a moment after the last answer: the one who hopped for it is still saying a line of its own (the engine's hop, QUIET) */
  useLayoutEffect(() => {
    const room = stage.current!.closest('.room')!;
    if (round !== null) { room.classList.add('whoAsking'); return; }
    const id = window.setTimeout(() => room.classList.remove('whoAsking'), QUIET);
    return () => clearTimeout(id);
  }, [round]);
  useEffect(() => () => document.querySelector('#tour .room.whoAsking')?.classList.remove('whoAsking'), []);

  /* the sheet has been closed: there both answers can be given or changed, so the table asks what is still open */
  useEffect(() => { if (shut) setRound(who && kind ? null : who ? 1 : 0); }, [shut]);

  /* what is promoted has changed, here or in the sheet: the wire on the lamp bends itself into the new thing. It draws
     itself together into a rod, the picture changes while it is one, and it springs open; the clip, already a clip, hops */
  useEffect(() => {
    const next = KINDS.find(k => k.id === kind) ?? KINDS[0], img = clip.current;
    if (!img || (next === lit && !kind)) return;
    if (still || !img.offsetParent) { setLit(next); return; }
    if (next === lit) { img.animate([{ translate: '0 0', scale: '1 1' }, { translate: '0 0', scale: '1.12 .86', offset: .16 }, { translate: '0 -1.3em', scale: '.95 1.06', offset: .5 }, { translate: '0 0', scale: '1.1 .9', offset: .84 }, { translate: '0 0', scale: '1 1' }], { duration: BEND, easing: 'ease-out' }); return; }
    img.animate([{ scale: '1 1', rotate: '0deg' }, { scale: '.07 1.1', rotate: '0deg', offset: .26 }, { scale: '.07 1.1', rotate: '-5deg', offset: .34 }, { scale: '.07 1.1', rotate: '4deg', offset: .42 }, { scale: '.07 1.1', rotate: '0deg', offset: .5 }, { scale: '1.14 .92', rotate: '0deg', offset: .76 }, { scale: '1 1', rotate: '0deg' }], { duration: BEND, easing: 'cubic-bezier(.3,.6,.4,1)' });
    const id = window.setTimeout(() => setLit(next), BEND * .38);
    return () => { clearTimeout(id); setLit(next); };
  }, [kind]);

  /* a new question: whoever answered with the keyboard goes on with the keyboard */
  useEffect(() => {
    if (keys.current && round !== null) stage.current!.querySelector<HTMLElement>('.whoSay.g')?.focus({ preventScroll: true });
    keys.current = false;
  }, [round]);

  /* until one is picked, the three take turns asking for it: the bubble jumps and its owner hops */
  useEffect(() => {
    if (round === null || right !== null || still) return;
    let i = -1;
    const id = window.setInterval(() => {
      const el = stage.current!;
      const box = el.getBoundingClientRect();
      if (el.inert || document.hidden || box.right < 0 || box.left > innerWidth || box.bottom < 0 || box.top > innerHeight || el.matches(':hover,:focus-within')) return;
      measure.current();
      i = (i + 1) % 3;
      el.querySelectorAll<HTMLElement>('.whoSay.g')[i]?.animate([{ transform: 'none' }, { transform: 'translateY(-.5em)', offset: .38 }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.3,.6,.4,1)' });
      hop(ROUNDS[round].crew[i]);
    }, NUDGE);
    return () => clearInterval(id);
  }, [round, right]);

  const pick = (i: number) => {
    if (round === null || right !== null) return;
    const n = round, el = stage.current!, bubble = el.querySelectorAll<HTMLElement>('.whoSay.g')[i], item = (n ? KINDS : WHOS)[i];
    const last = n === 1 || !!kind;                            /* nothing is left to ask: the sheet is next */
    keys.current = el.contains(document.activeElement);
    if (n) setKind(KINDS[i].id); else setWho(WHOS[i].id);
    if (!n && !still) setAir(true);                            /* its thing is not on the table until it has come down */
    setRight(i);
    hop(ROUNDS[n].crew[i]);
    /* the bubble has been seen as right: its thing comes down, and the next question is asked meanwhile */
    const on = () => {
      const from = bubble.getBoundingClientRect();
      setRight(null);
      setRound(last ? null : 1);
      if (still) { if (last) open(); return; }
      if (n) { later(open, BEND); return; }                    /* the wire on the lamp is bending (above): the sheet waits for it */
      /* the gap it comes down through: between the Brain and the Scriptwriter, at the height of their heads */
      const l = seat(0)?.querySelector('img')?.getBoundingClientRect(), r = seat(5)?.querySelector('img')?.getBoundingClientRect();
      fly(el, item.art, from, el.querySelector<HTMLElement>('.whoKept')!, item.foot, l && r ? { x: (l.right + r.left) / 2, y: (l.top + l.bottom) / 2 } : null, () => { setAir(false); if (last) open(); });
    };
    if (still) on(); else later(on, HOLD);
  };

  const ask = round === null ? null : ROUNDS[round], answers = round ? KINDS : WHOS;
  const mine = WHOS.find(w => w.id === who), thing = KINDS.find(k => k.id === kind);
  const foot = (a: { foot: number }) => ({ '--foot': a.foot }) as CSSProperties;
  return (
    <div ref={stage} className="whoTalk">
      {/* the lamp. On it stands what is promoted, which is also the way to the sheet; left of it, who it is for */}
      <div className="whoStage">
        <i className="hoSpill" /><i className="hoPad" /><i className="hoBeam" />
        <button type="button" className={mine && !air ? 'whoKept on' : 'whoKept'} disabled={!mine || right !== null} aria-label={mine && `${ROUNDS[0].ask} ${mine.name}. Change`} onClick={() => setRound(0)}>
          <img src={(mine ?? WHOS[0]).art} style={foot(mine ?? WHOS[0])} alt="" draggable={false} />
          <i className="whoDot"><Tick /></i>
        </button>
        {/* one picture, always there: it is where the traveller jumps from (Holo.tsx) */}
        <button type="button" className="whoLit" aria-haspopup="dialog" aria-label={thing ? `${thing.name}. Paste your link` : 'Paste your link'} onClick={open}>
          <img ref={clip} src={lit.art} style={foot(lit)} alt="" draggable={false} />
        </button>
      </div>
      {ask && (
        <div className="whoRound" key={round} role="group" aria-labelledby="whoAsk">
          <p id="whoAsk" className="whoSay q" style={over(seats[ask.host])}>{ask.ask}</p>
          {answers.map((a, i) => (
            <button key={a.id} type="button" className={right === i ? 'whoSay g yes' : right !== null ? 'whoSay g no' : 'whoSay g'} style={{ ...over(seats[ask.crew[i]]), '--i': i + 1 } as CSSProperties}
              aria-pressed={right === i} onPointerEnter={e => { if (e.pointerType === 'mouse' && right === null) hop(ask.crew[i]); }} onClick={() => pick(i)}>
              <Tick />{a.guess}
            </button>
          ))}
        </div>
      )}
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
      <div className="whoSet" role="group" aria-label="What are you promoting?">
        {KINDS.map(k => (
          <button key={k.id} type="button" className="whoCard" data-kind={k.id} aria-pressed={kind === k.id} onClick={() => pickKind(k.id)}>
            <span className="whoThing"><img src={k.art} alt="" draggable={false} /></span>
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
    /* closed: the engine gives the focus back to its own button, which is put away here; the thing on the lamp stands in for it */
    const closed = () => {
      if (!box.dataset.who && !box.classList.contains('whoSheet')) return;
      delete box.dataset.who;
      setShut(n => n + 1);
      const lamp = document.querySelector<HTMLElement>('#tour .whoLit');
      if (lamp && (document.activeElement === document.body || document.activeElement?.matches('.tableLink'))) lamp.focus({ preventScroll: true });
    };
    box.addEventListener('close', closed);
    return () => { watch.disconnect(); box.removeEventListener('close', closed); };
  }, []);

  /* in the room: both are answered, and the engine's own button opens the sheet */
  const fromTable = () => layer?.querySelector<HTMLElement>('.tableLink')?.click();
  const inSheet = (answer: { who?: Who; kind?: Kind }) => {
    if (answer.who) setWho(answer.who);
    if (answer.kind) setKind(answer.kind);
    now.current = { ...now.current, ...answer };
    suit(true);
  };

  return (
    <>
      {panes && layer && createPortal(<Guess who={who} kind={kind} setWho={setWho} setKind={setKind} open={fromTable} shut={shut} />, layer)}
      {createPortal(<Answers who={who} kind={kind} pickWho={who => inSheet({ who })} pickKind={kind => inSheet({ kind })} />, cards)}
    </>
  );
}
