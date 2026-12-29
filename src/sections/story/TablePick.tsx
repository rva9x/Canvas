/* What is promoted, at the meeting table: a product, an app or a person (kind.ts). It is the switch for the whole tour,
   and this, in the first room, is where it is switched.
   (Before: three things on a ring round the lamp, each with its name on a key, and a "Choose" button. Yiru: not clear,
   not definite, not fine enough, and the three did not go round. Then one thing on the lamp and a switch over the
   room: she crossed the switch out and drew the three on the table, one in the middle and one on either side, with
   arrows round them: "it has to go round like this". No paper clip and no silver things either.)
   So the three stand on the table as on a turntable: the headphones, the phone and Blue. One is in the middle, large,
   held by the lamp's light; the two others stand left and right of it, smaller and paler. One of the crew asks in a
   speech bubble what is promoted. Until the visitor has chosen, the ring turns by one place every few seconds: the one
   on the right comes round the front into the middle, the one in the middle goes on to the left, and the one on the
   left goes round behind the lamp to the right. A press on one of the three chooses it: it comes into the middle by
   the shorter way (it jumps for it there, and the one who asked hops). A press on the one in the middle also opens the
   sheet for the link. Nobody has to choose: who goes on to the next room keeps the one that was in the middle.
   Afterwards the three stay: another one can be taken at any time, the one in the middle is the way to the sheet, and
   it is what jumps off the table and travels through the rooms (Holo.tsx, Yours.tsx).
   By the address (local preview only, like the story itself):
     (nothing)   as above
     ?who=sheet  the table keeps its one pane; the sheet it opens asks who it is for and what is promoted first
     ?who=0      one pane, one sheet for everybody, and it is the product
   Nobody's face is covered: the bubble is in the band over the heads where the crew always speaks, the one in the
   middle stands in the gap between the two who sit behind the lamp, and the two at the sides are low enough to stay
   on the table in front of them.
   Either way the sheet is the engine's own ("what should 2mv promote?"): its link field, its buttons and what they do
   stay. Here it shows what was chosen, where it can still be changed, and its field asks for the link that goes with it.
   Styles: table-pick.css.
   (Not the section "Who are you creating for?" further down the page: that is Audience.tsx.) */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { calm } from '../hero/clock';
import { useJump } from './Holo';
import { KINDS, KIND_ON, SETS, keepKind, kindNow, kindOwn, roomNow, setKind, useKind, useKindOwn, type Kind } from './kind';
import './table-pick.css';

export const WHO: 'panes' | 'sheet' | 'off' = !KIND_ON ? 'off' : new URLSearchParams(location.search).get('who') === 'sheet' ? 'sheet' : 'panes';

export type Who = 'solo' | 'agency' | 'brand';
/** Who the video is for. Only ?who=sheet still asks it, in the sheet (the page's own words for the three, as in Audience.tsx). */
export const WHOS: { id: Who; name: string }[] = [
  { id: 'solo', name: 'On my own' },
  { id: 'agency', name: 'Agency' },
  { id: 'brand', name: 'Our brand' }
];
const FOR = 'Who are you creating for?';
/** The question at the table, and who puts it, by the crew's numbers (data-who): the Scriptwriter, across the lamp. */
const ASK = 'What are we promoting?', HOST = 5;
/** The words in the sheet's field: whose link, and to what. */
function fieldFor(who: Who, kind: Kind) {
  const { link } = SETS[kind];
  const whose = who === 'agency' ? 'your client’s' : who === 'brand' && kind === 'person' ? 'a' : 'your';
  return { hint: `paste ${whose} ${link} link`, label: link[0].toUpperCase() + link.slice(1) + ' link' };
}

const Tick = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m4.2 8.4 2.5 2.5 5.1-5.6" /></svg>
);

/* TURN: how long each of the three stands in the middle while nobody has chosen. QUIET: how long the table is quiet
   after a hop while the one who hopped says its line (the engine's 2.65 s). AWAY: how far the room has slid off, of
   its width, when the one in the middle is kept unasked. RISE: when the sheet opens after a press on the one in the
   middle that also chose it. */
const TURN = 3000, QUIET = 2650, AWAY = .12, RISE = 760;

/* The ring the three stand on, seen almost from the side, in hundredths of the room's width. FAR: how far left and
   right of the lamp the two others stand, and BACK: how much higher (they are a little further away). SMALL: their
   size against the one in the middle. DIM: how much is seen of them (nearly all: they are solid things standing on
   the table, only paler than the one in the light, table-pick.css), and FAINT: of one that is passing behind the
   lamp. HIGH: how far the light holds the one in the middle over the lamp.
   STIFF, DAMP: the spring that turns the ring. A thing is in its new place after about .7 s, a touch past it and back;
   a new place asked for while it turns is taken up without a jolt. */
const FAR = 9.8, BACK = .7, SMALL = .68, DIM = .94, FAINT = .5, HIGH = .55, STIFF = 34, DAMP = 9.6;
const THIRD = Math.PI * 2 / 3, WIDE = FAR / Math.sin(THIRD);
const mod = (n: number, m: number) => ((n % m) + m) % m, mix = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (k: number) => { const u = Math.min(1, Math.max(0, k)); return u * u * (3 - 2 * u); };

/* It is chosen: it jumps where it stands */
const YES: Keyframe[] = [
  { transform: 'translateY(0) scale(1) rotate(0deg)', easing: 'cubic-bezier(.3,0,.6,1)' },
  { transform: 'translateY(2%) scale(1.09,.9) rotate(0deg)', offset: .14, easing: 'cubic-bezier(.2,.8,.3,1)' },
  { transform: 'translateY(-18%) scale(.95,1.08) rotate(-7deg)', offset: .46, easing: 'cubic-bezier(.5,0,.8,.4)' },
  { transform: 'translateY(1.5%) scale(1.08,.92) rotate(2deg)', offset: .74, easing: 'cubic-bezier(.3,0,.5,1)' },
  { transform: 'translateY(-2%) scale(.99,1.02) rotate(0deg)', offset: .88, easing: 'cubic-bezier(.4,0,.6,1)' },
  { transform: 'translateY(0) scale(1) rotate(0deg)' }
];

const READY: HTMLImageElement[] = [];

/** Where the question's bubble stands: over its speaker (x, a percentage of the room), and leaning inwards near a wall
    so that it stays in the room. Its tail keeps pointing at the speaker. */
const over = (x = 50) => ({ '--x': x, '--t': 50 + Math.max(-38, Math.min(38, x > 78 ? (x - 78) * 2.2 : x < 22 ? (x - 22) * 2.2 : 0)) }) as CSSProperties;

/** The crew asks; the three stand on the table, one of them in the lamp's light. All of it is laid over the room
    beside the engine's own button (.tableLink), which is put away: the engine still says through it when the table
    can be used, and this follows. */
function Table({ open }: { open: () => void }) {
  const stage = useRef<HTMLDivElement>(null), pic = useJump(), still = useMemo(calm, []);
  const kind = useKind(), own = useKindOwn();
  const [seats, setSeats] = useState<Record<number, number>>({});   /* where each of the crew sits: x, a percentage of the room */
  const timers = useRef<number[]>([]), measure = useRef(() => {}), seen = useRef(false), quiet = useRef(false), was = useRef(own);
  const soon = useRef(0);                                      /* the sheet that is about to open */
  /* the ring. at: how far it has turned, in places (KINDS[n] is in the middle at n, n + 3, ...); to: where it is going;
     v: how fast; cheer: the one that jumps when it has come into the middle */
  const ring = useRef({ at: 0, to: 0, v: 0, id: 0, last: 0, cheer: null as Kind | null });
  const things = useRef<Partial<Record<Kind, HTMLButtonElement | null>>>({});
  const asking = !own;
  const later = (run: () => void, ms: number) => { timers.current.push(window.setTimeout(run, ms)); };
  /* the table can be used: it is there, nothing is open over it, and the page is looked at */
  const ready = () => !!stage.current && !stage.current.closest('[inert]') && !document.querySelector('dialog[open]') && !document.hidden;
  /* how far the first room has slid off, of its width (as the traveller's jump measures it, Holo.tsx); nothing while the tour is out of sight */
  const off = () => {
    const room = stage.current?.closest<HTMLElement>('.room'), box = document.querySelector('.rail')?.getBoundingClientRect();
    if (!room || !box || !box.width || box.bottom < -innerHeight * .5 || box.top > innerHeight * 1.5) return null;
    return room.style.visibility === 'hidden' ? 1 : Math.abs(box.left - room.getBoundingClientRect().left) / box.width;
  };
  /* a click on a seat is how the engine lets one of the crew speak out of turn: here it is only wanted for the hop that goes with it */
  const hop = (id: number) => stage.current?.closest('.room')?.querySelector<HTMLElement>(`.member[data-who="${id}"]`)?.click();

  /* each of the three where the ring has it (table-pick.css reads the numbers). Round the ring from the middle:
     the front half is the way between the middle and a side, the back half the way round behind the lamp */
  const draw = () => {
    const r = ring.current;
    KINDS.forEach((k, i) => {
      const el = things.current[k];
      if (!el) return;
      const turn = (i - r.at) * THIRD, near = Math.cos(turn), lit = ease((near - .5) / .5);
      const size = mix(SMALL, 1, (near + .5) / 1.5), up = BACK * (1 - near) / 1.5 + HIGH * lit;
      const seen = near >= -.5 ? mix(DIM, 1, ease((near + .5) / 1.5)) : mix(FAINT, DIM, (near + 1) / .5);
      el.style.setProperty('--x', (WIDE * Math.sin(turn)).toFixed(3));
      el.style.setProperty('--y', (-up).toFixed(3));
      el.style.setProperty('--s', size.toFixed(4));
      el.style.setProperty('--o', seen.toFixed(3));
      el.style.setProperty('--lit', lit.toFixed(3));
      el.style.zIndex = String(20 + Math.round(near * 9));
    });
  };
  const step = (now: number) => {
    const r = ring.current;
    /* in small steps, so that a long frame does not throw the spring */
    for (let left = Math.min(.05, (now - r.last) / 1000); left > 0; left -= .004) {
      const dt = Math.min(.004, left);
      r.v += (-STIFF * (r.at - r.to) - DAMP * r.v) * dt;
      r.at += r.v * dt;
    }
    r.last = now;
    const there = Math.abs(r.at - r.to) < .0006 && Math.abs(r.v) < .004;
    if (there) { r.at = r.to; r.v = 0; }
    draw();
    /* chosen by the visitor: it jumps as it comes to stand in the middle */
    if (r.cheer && Math.abs(r.at - r.to) < .05) {
      const k = r.cheer;
      r.cheer = null;
      if (KINDS[mod(r.to, 3)] === k) things.current[k]?.querySelector('.whoJump')?.animate(YES, { duration: 660 });
    }
    r.id = there ? 0 : requestAnimationFrame(step);
  };
  const go = () => { const r = ring.current; if (!r.id) { r.last = performance.now(); r.id = requestAnimationFrame(step); } };

  useLayoutEffect(() => {
    const r = ring.current;
    r.at = r.to = KINDS.indexOf(kindNow());
    draw();
    return () => { cancelAnimationFrame(r.id); r.id = 0; };
  }, []);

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
    /* every look for the film room is fetched and unpacked now: a take must not hold the page up when it is first
       shown (they are kept, so that what was unpacked is not thrown away) */
    if (!READY.length) KINDS.forEach(k => SETS[k].looks.forEach(src => { const im = new Image(); im.src = src; im.decode?.().catch(() => {}); READY.push(im); }));
    return () => { watch.disconnect(); size.disconnect(); link.classList.remove('whoOff'); timers.current.forEach(clearTimeout); };
  }, []);

  /* while the question is up the crew's own lines wait: the one who asks would speak over its own question. They come
     back a moment after the answer: the one who hopped for it is still saying a line of its own (the engine's hop, QUIET) */
  useLayoutEffect(() => {
    const room = stage.current!.closest('.room')!;
    if (asking) { room.classList.add('whoAsking'); return; }
    /* plain time from the hop. Under an open sheet, or out of sight, the engine stands still and the bubble with it, so
       the lines stay hidden; when it runs again an old line goes out with the first frame */
    let end = performance.now() + QUIET;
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
  }, [asking]);
  useEffect(() => () => document.querySelector('#tour .room:is(.whoAsking,.whoBack)')?.classList.remove('whoAsking', 'whoBack'), []);

  /* something else is promoted: the ring turns it into the middle, by the shorter way (the next one comes from the
     right, round the front). Where nothing would be seen of it (the table is away) it simply stands there */
  useEffect(() => {
    const r = ring.current, by = mod(KINDS.indexOf(kind) - r.to, 3);
    if (!by) return;
    r.to += by === 2 ? -1 : 1;
    if (still || !stage.current!.offsetParent || off() !== 0) { r.at = r.to; r.v = 0; r.cheer = null; draw(); return; }
    go();
  }, [kind]);

  /* it has been chosen. By the visitor, here: the one who asked hops, and the thing jumps for it when it stands in
     the middle. Kept unasked on the way to the next room, or chosen in the sheet: nothing more */
  useEffect(() => {
    if (own === was.current) return;
    was.current = own;
    if (!own || quiet.current || !ready() || off() !== 0) return;
    hop(HOST);
    if (still) return;
    ring.current.cheer = kindNow();
    go();
  }, [own]);

  /* until somebody chooses: the ring turns by one place every few seconds (not while the table is away, a sheet is
     open, or the visitor is at one of the three). And who goes on to the next room without choosing keeps the one
     that is in the middle, with no hop and no sheet. (Not before the room has stood there with the table ready: the
     page may be opened further down the story, with this room already put away, and then nobody has been asked yet) */
  useEffect(() => {
    if (!asking) return;
    let idle = 0;
    const id = window.setInterval(() => {
      if (document.querySelector('dialog[open]')) { idle = 0; return; }
      const gone = off();
      if (gone === null) { idle = 0; return; }
      if (gone > .02) {
        idle = 0;
        if (seen.current && gone > AWAY) { quiet.current = true; keepKind(); }
        return;
      }
      if (!ready()) { idle = 0; return; }
      seen.current = true;
      if (document.querySelector('#tour .whoLit:is(:hover,:focus-visible,:active),#tour .kindSwitch:is(:hover,:focus-within)')) { idle = 0; return; }
      if ((idle += 150) < TURN) return;
      idle = 0;
      measure.current();
      setKind(KINDS[(KINDS.indexOf(kindNow()) + 1) % KINDS.length], 'table');
    }, 150);
    return () => clearInterval(id);
  }, [asking]);

  /* one of the three is pressed: it is the one, and it comes into the middle. The one that is in the middle already:
     not chosen yet, it is chosen, and when it has jumped the sheet opens (never in the click itself: the jump is the
     answer, the sheet what comes of it); chosen, the sheet opens now.
     (Each of the three is its own button, so what is pressed is what is taken, wherever the ring has carried it since) */
  const press = (k: Kind) => {
    clearTimeout(soon.current);
    const mid = k === kindNow(), mine = kindOwn();
    if (mid && mine) { open(); return; }
    setKind(k);
    if (!mid) return;
    soon.current = window.setTimeout(() => { if (ready()) open(); }, still ? 240 : RISE);
    timers.current.push(soon.current);
  };

  /* while the question is up the crew's own lines wait. Not a line the visitor asks for: a press on one of the crew,
     on the glass or on "knock on the glass" has somebody speak, and for that long the question makes way (whoHeard,
     table-pick.css). The hop that goes with an answer is a press of this component's own (not trusted) and does not count */
  useEffect(() => {
    if (!asking) return;
    const room = stage.current!.closest<HTMLElement>('.room')!;
    let id = 0;
    const heard = (e: MouseEvent) => {
      const at = e.target as Element | null;
      if (!e.isTrusted || !at?.closest || !(room.contains(at) ? at.closest('.member,.knock') : roomNow() === 0 && at.closest('[data-knock]'))) return;
      room.classList.add('whoHeard');
      clearTimeout(id);
      id = window.setTimeout(() => room.classList.remove('whoHeard'), 2400);
    };
    /* (as the click goes down: the seat's own listener stops it from coming up) */
    document.addEventListener('click', heard, true);
    return () => { document.removeEventListener('click', heard, true); clearTimeout(id); room.classList.remove('whoHeard'); };
  }, [asking]);

  return (
    <div ref={stage} className="whoTalk">
      <div className="whoStage">
        <i className="hoSpill" /><i className="hoPad" /><i className="hoBeam" />
        <div className="whoRing" role="group" aria-label={ASK}>
          {KINDS.map(k => {
            const set = SETS[k], mid = k === kind;
            return (
              <button key={k} ref={el => { things.current[k] = el; }} type="button" className="whoLit" data-thing={k} aria-pressed={mid}
                aria-haspopup={mid ? 'dialog' : undefined} aria-label={`${set.name}: ${set.thing}` + (mid ? '. Paste your link' : '')} onClick={() => press(k)}>
                {/* the picture of the one in the middle is where the traveller jumps from (Holo.tsx) */}
                <span className="whoJump"><img ref={mid ? pic : undefined} src={set.obj} alt="" draggable={false} /></span>
              </button>
            );
          })}
        </div>
        {/* what the one in the middle is: the one word the table says about it */}
        <b key={kind} className="whoName" aria-hidden="true">{SETS[kind].name}</b>
      </div>
      {asking && <p className="whoSay" style={over(seats[HOST])}>{ASK}</p>}
    </div>
  );
}

/** The answers in the sheet. What is promoted can still be changed there; in ?who=sheet it is asked there first,
    after who it is for (both: the table has not asked, and the sheet asks both). */
function Answers({ who, kind, both, pickWho, pickKind }: { who: Who | null; kind: Kind | null; both: boolean; pickWho: (who: Who) => void; pickKind: (kind: Kind) => void }) {
  return (
    <>
      {both && (
        <div className="whoFor" role="group" aria-label={FOR}>
          {WHOS.map(w => <button key={w.id} type="button" aria-pressed={who === w.id} onClick={() => pickWho(w.id)}>{w.name}</button>)}
        </div>
      )}
      <div className="whoSet" role="group" aria-label={ASK}>
        {KINDS.map(k => (
          <button key={k} type="button" className="whoCard" aria-pressed={kind === k} onClick={() => pickKind(k)}>
            <span className="whoThing"><img src={SETS[k].obj} alt="" draggable={false} /></span>
            <b>{SETS[k].name}</b>
            <i className="whoDot"><Tick /></i>
          </button>
        ))}
      </div>
    </>
  );
}

const part = (name: string) => Object.assign(document.createElement('div'), { className: name });

export default function TablePick({ panes }: { panes: boolean }) {
  const [who, setWho] = useState<Who | null>(null), [layer, setLayer] = useState<Element | null>(null);
  /* what is promoted counts as answered once it is the visitor's own: until then the table is only showing the three in turn */
  const now = useKind(), own = useKindOwn(), kind = own ? now : null;
  /* two parts that are put into the sheet each time it opens: the engine empties the sheet when it closes */
  const cards = useMemo(() => part('whoCards'), []), fold = useMemo(() => { const f = part('whoFold'); f.append(part('')); return f; }, []);
  const answer = useRef({ who, kind });
  answer.current = { who, kind };

  useLayoutEffect(() => setLayer(document.querySelector('#tour .r0 .layer')), []);

  /* the sheet's field asks for what was chosen; until everything it asks is answered it stays folded away. (At the
     table nobody is asked who the video is for: the field speaks as to somebody on their own) */
  const suit = (focus = false) => {
    const box = document.querySelector<HTMLElement>('#lightbox')!, field = box.querySelector<HTMLInputElement>('.newLink input');
    if (!cards.isConnected || !field) return;
    const { kind } = answer.current, who = answer.current.who ?? (panes ? 'solo' : null), words = who && kind && fieldFor(who, kind);
    box.dataset.who = words ? who + ' ' + kind : '';
    fold.inert = !words;
    if (!words) return;
    field.placeholder = words.hint;
    field.setAttribute('aria-label', words.label);
    box.querySelector('.newLink button')?.setAttribute('aria-label', 'Start free with ' + words.hint.slice(6));
    if (focus) field.focus({ preventScroll: true });
  };
  /* an answer has changed: the field follows. The caret goes to the field
     when the field comes up, not each time an answer is changed after that */
  useEffect(() => { suit(fold.inert); }, [who, kind]);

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
      if (fold.inert) box.querySelector<HTMLElement>(answer.current.who || panes ? '.whoCard' : '.whoFor button')?.focus({ preventScroll: true });
    };
    const watch = new MutationObserver(() => { if (box.matches('.newProject.studioSheet') && !cards.isConnected) dress(); });
    watch.observe(box, { childList: true });
    /* the engine refuses a bad link with "Enter a product link…": say which link, when it is not a product's */
    const refused = (e: Event) => {
      const field = e.target as HTMLInputElement, { kind } = answer.current;
      if (!cards.isConnected || fold.inert || !kind || kind === 'product' || !field.matches?.('.newLink input') || !field.validity.customError) return;
      field.setCustomValidity(kind === 'app' ? 'Enter an app link, like example.com/app.' : 'Enter a profile link, like example.com/you.');
    };
    box.addEventListener('invalid', refused, true);
    /* closed: the engine gives the focus back to its own button, which is put away here; the thing in the middle stands in for it */
    const closed = () => {
      if (!box.dataset.who && !box.classList.contains('whoSheet')) return;
      delete box.dataset.who;
      /* (or one of the three that is no longer the one in the middle: another was taken in the sheet) */
      const lamp = document.querySelector<HTMLElement>('#tour .whoLit[aria-pressed=true]'), at = document.activeElement;
      if (lamp && (at === document.body || at?.matches('.tableLink,.whoLit'))) lamp.focus({ preventScroll: true });
    };
    box.addEventListener('close', closed);
    return () => { watch.disconnect(); box.removeEventListener('close', closed); box.removeEventListener('invalid', refused, true); };
  }, []);

  /* in the room: the engine's own button opens the sheet */
  const fromTable = () => {
    const box = document.querySelector<HTMLDialogElement>('#lightbox');
    if (box?.open) return;
    /* the thing in the middle takes the focus, so that the sheet (and the canvas after it) give it back there */
    layer?.querySelector<HTMLElement>('.whoLit[aria-pressed=true]')?.focus({ preventScroll: true });
    layer?.querySelector<HTMLElement>('.tableLink')?.click();
  };

  return (
    <>
      {panes && layer && createPortal(<Table open={fromTable} />, layer)}
      {createPortal(<Answers who={who} kind={kind} both={!panes} pickWho={setWho} pickKind={k => setKind(k)} />, cards)}
    </>
  );
}
