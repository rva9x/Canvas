/* What is promoted, at the meeting table: a product, an app or a person (kind.ts). It is the switch for the whole tour,
   and this, in the first room, is where it is switched.
   The three stand on the table as on a turntable. One is in the middle, large, and floats a little; the two others stand
   left and right of it, smaller. One of the crew asks in a speech bubble what is promoted. Until the visitor has chosen,
   the ring turns by one place every second, once round: the one on the right comes round the front into the middle, the
   one in the middle goes on to the left, and the one on the left goes round behind to the right. A press on one of the
   three chooses it: it comes into the middle by the shorter way (it jumps for it there, and the one who asked hops), and
   the tour goes on with it to the next room ("用户选中了就直接切到下一屏"). A press on what was taken already opens the
   sheet for the link.
   That one of them is the visitor's to take is made plain in two ways (Yiru, 2026-12-29: "有什么方式强制让用户在这一页选择一个 …
   或者 … 暗示用户他们可以切换和选择", then "D+E？"): for who stays and does nothing the line on the table closes on the one in front, and
   when it is shut the crew takes that one; who goes straight on without choosing is held once (pick.ts, PickHints.tsx): the
   room gives, the crew turns round: "Wait! Pick one first." The next push goes on, with the one that was in the middle.
   Afterwards the three stay: another one can be taken at any time, the one in the middle is the way to the sheet, and
   it is what jumps off the table and travels through the rooms (jump.ts, Yours.tsx).
   Nobody's face is covered: the bubble is in the band over the heads where the crew always speaks, the one in the
   middle stands in the gap between the two who sit behind it, and the two at the sides are low enough to stay
   on the table in front of them.
   The sheet is the engine's own ("what should 2mv promote?"): its link field, its buttons and what they do stay. Here it shows
   what was chosen, where it can still be changed, and its field asks for the link that goes with it.
   Styles: table-pick.css, lime-table.css, pick.css, table-top.css.
   (Not the section "Which one sounds like you?" further down the page: that is AudienceTimeline.tsx.) */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { lies } from '../../engine/page';
import { calm } from '../hero/clock';
import { useJump } from './jump';
import { KINDS, SETS, keepKind, kindNow, kindOwn, roomNow, roomsFollow, setKind, useKind, useKindOwn, type Kind } from './kind';
import './table-pick.css';
import './lime-table.css';
import { guardRoom, mayLeave } from './pick';
import { face, lean } from './PickHints';
import './pick.css';
import TableTop from './TableTop';

/** The question at the table, and who puts it, by the crew's numbers (data-who): the Scriptwriter, across the table. */
const ASK = 'What are we promoting?', HOST = 5;
/** What is said to somebody who goes on without an answer. */
const WAIT = 'Wait! Pick one first.';
/** The words in the sheet's field: a link to what. */
function fieldFor(kind: Kind) {
  const { link } = SETS[kind];
  return { hint: `paste your ${link} link`, label: link[0].toUpperCase() + link.slice(1) + ' link' };
}

const Tick = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m4.2 8.4 2.5 2.5 5.1-5.6" /></svg>
);

/* TURN: how long each of the three stands in the middle while nobody has chosen, where nothing moves (prefers-reduced-motion).
   QUIET: how long the table is quiet after a hop while the one who hopped says its line (the engine's 2.65 s). */
const TURN = 3000, QUIET = 2650;

/* The ring the three stand on, seen almost from the side, in hundredths of the room's width. FAR: how far left and
   right of the middle the two others stand, and BACK: how much higher (they are a little further away). SMALL: their
   size against the one in the middle. DIM: how much is seen of them (nearly all: they are solid things standing on
   the table), and FAINT: of one that is passing behind. HIGH: how far the one in the middle floats over the table.
   STIFF, DAMP: the spring that turns the ring. A thing is in its new place after about .7 s, a touch past it and back;
   a new place asked for while it turns is taken up without a jolt. */
const FAR = 10.9, BACK = .97, SMALL = .68, DIM = .94, FAINT = .7, HIGH = 1.37, STIFF = 34, DAMP = 9.6;
const THIRD = Math.PI * 2 / 3, WIDE = FAR / Math.sin(THIRD);
const mod = (n: number, m: number) => ((n % m) + m) % m, mix = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (k: number) => { const u = Math.min(1, Math.max(0, k)); return u * u * (3 - 2 * u); };

/* LAP: how long each stands in front while the ring goes round once, before it rests; LIES: a pointer that has not moved for so
   long only lies there, and nothing waits for it; SHUT: how long the line takes to close;
   CAUGHT: how long a push is held at least (a trackpad runs on for most of a second); STARE: how long the crew looks up then; SOON: who chooses within that time was on the way; READ: a push that comes sooner than this after the table is there was not meant for it; ONWARD: how long after the press the tour goes on with what was taken: it is in the middle by then, and jumps */
const LAP = 760, LIES = 2500, SHUT = 8000, CAUGHT = 1000, STARE = 2600, SOON = 6000, READ = 800, ONWARD = 690;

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

/** What is said over the one who asks. The bubble before it fades as the next one comes. */
function Says({ text, at }: { text: string | null; at: CSSProperties }) {
  const [old, setOld] = useState<string | null>(null), was = useRef(text);
  useLayoutEffect(() => {
    if (was.current === text) return;
    setOld(was.current);
    was.current = text;
    const id = setTimeout(setOld, 180, null);
    return () => clearTimeout(id);
  }, [text]);
  return (
    <>
      {old && old !== text && <p className="whoSay gone" style={at} aria-hidden="true">{old}</p>}
      {text && <p key={text} className="whoSay" style={at}>{text}</p>}
    </>
  );
}
/** on, and for a moment longer: what goes has the time to fade */
function useFading(on: boolean) {
  const [late, setLate] = useState(on);
  useEffect(() => {
    if (on) { setLate(true); return; }
    const id = setTimeout(setLate, 180, false);
    return () => clearTimeout(id);
  }, [on]);
  return on || late;
}

/** The crew asks; the three stand on the table, one of them in the middle. All of it is laid over the room
    beside the engine's own button (.tableLink), which is put away: the engine still says through it when the table
    can be used, and this follows. */
function Table({ open }: { open: () => void }) {
  const stage = useRef<HTMLDivElement>(null), pic = useJump(), still = useMemo(calm, []);
  const kind = useKind(), own = useKindOwn();
  const [seats, setSeats] = useState<Record<number, number>>({});   /* where each of the crew sits: x, a percentage of the room */
  const timers = useRef<number[]>([]), measure = useRef(() => {}), seen = useRef(false), quiet = useRef(false), was = useRef(own);
  /* the ring. at: how far it has turned, in places (KINDS[n] is in the middle at n, n + 3, ...); to: where it is going;
     v: how fast; cheer: the one that jumps when it has come into the middle */
  const ring = useRef({ at: 0, to: 0, v: 0, id: 0, last: 0, cheer: null as Kind | null });
  const things = useRef<Partial<Record<Kind, HTMLButtonElement | null>>>({});
  const captions = useRef<Partial<Record<Kind, HTMLButtonElement | null>>>({});
  const asking = !own;
  /* what the bubble says instead of the question; whether the ring has gone round and rests, and the visitor is waited for */
  const [line, setLine] = useState<string | null>(null), [rest, setRest] = useState(false), closes = asking && rest, closing = useFading(closes);
  const held = useRef(0), mine = useRef(false), wanted = useRef(1), onward = useRef(0), since = useRef(0), shut = useRef<HTMLElement>(null);
  const later = (run: () => void, ms: number) => { timers.current.push(window.setTimeout(run, ms)); };
  /* a sheet is open over the page */
  const sheet = useMemo(() => { const all = document.getElementsByTagName('dialog'); return () => { for (const d of all) if (d.open) return true; return false; }; }, []);
  /* the table can be used: it is there, nothing is open over it, and the page is looked at */
  const ready = () => !!stage.current && !stage.current.closest('[inert]') && !sheet() && !document.hidden;
  /* how far the first room has slid off, of its width (as the traveller's jump measures it, jump.ts); nothing while the tour is out of sight */
  const off = () => {
    const room = stage.current?.closest<HTMLElement>('.room'), tour = room && lies(room.closest<HTMLElement>('#tour')!), y = scrollY, h = innerHeight;
    if (!room || !tour || y > tour.top + tour.high + h * .5 || y < tour.top - h * 1.5) return null;
    if (room.style.visibility === 'hidden') return 1;
    const box = room.parentElement!.getBoundingClientRect();
    return box.width ? Math.abs(box.left - room.getBoundingClientRect().left) / box.width : null;
  };
  /* a click on a seat is how the engine lets one of the crew speak out of turn: here it is only wanted for the hop that goes with it */
  const hop = (id: number) => stage.current?.closest('.room')?.querySelector<HTMLElement>(`.member[data-who="${id}"]`)?.click();

  /* each of the three where the ring has it (table-pick.css reads the numbers). Round the ring from the middle:
     the front half is the way between the middle and a side, the back half the way round behind. A thing is
     large only close to the middle: on its way there it would pass before the Brain's face */
  const draw = () => {
    const r = ring.current;
    KINDS.forEach((k, i) => {
      const el = things.current[k];
      if (!el) return;
      const turn = (i - r.at) * THIRD, near = Math.cos(turn), lit = ease((near - .8) / .2);
      const size = mix(SMALL, 1, near < -.5 ? (near + .5) / 1.5 : lit), up = BACK * (1 - near) / 1.5 + HIGH * lit;
      const seen = near >= -.5 ? mix(DIM, 1, ease((near + .5) / 1.5)) : mix(FAINT, DIM, (near + 1) / .5);
      el.style.setProperty('--x', (WIDE * Math.sin(turn)).toFixed(3));
      el.style.setProperty('--y', (-up).toFixed(3));
      el.style.setProperty('--s', size.toFixed(4));
      el.style.setProperty('--o', seen.toFixed(3));
      el.style.setProperty('--lit', lit.toFixed(3));
      el.style.zIndex = String(20 + Math.round(near * 9));
      const caption = captions.current[k];
      if (caption) {
        const depth = (1 - near) / 1.5;
        caption.style.setProperty('--travel', (Math.sin(turn) / Math.sin(THIRD)).toFixed(4));
        caption.style.setProperty('--depth', depth.toFixed(4));
        caption.toggleAttribute('data-back', depth > 1.09);
        caption.toggleAttribute('data-key', near > .93);        /* only in the middle a name stands on a key */
      }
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
    if (there) later(() => { if (!r.id && off() === 0) roomsFollow(); }, 200);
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
    room.classList.toggle('pickQuiet', asking);      /* the crew does not hop and mumble meanwhile (engine/site.js, tableTalk) */
    if (asking) { room.classList.add('whoAsking'); return; }
    /* plain time from the hop. Under an open sheet, or out of sight, the engine stands still and the bubble with it, so
       the lines stay hidden; when it runs again an old line goes out with the first frame */
    let end = performance.now() + QUIET;
    const id = window.setInterval(() => {
      const t = performance.now();
      if (document.hidden || sheet()) { end = Math.max(end, t + 350); return; }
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
    if (r.cheer) r.cheer = kind;                               /* another one was taken before the first had come: that one jumps */
    if (still || !stage.current!.offsetParent || off() !== 0) { r.at = r.to; r.v = 0; r.cheer = null; draw(); roomsFollow(); return; }
    go();
  }, [kind]);

  /* it has been chosen. By the visitor, here: the one who asked hops, and the thing jumps for it when it stands in
     the middle. Kept unasked on the way to the next room, or chosen in the sheet: nothing more */
  useEffect(() => {
    if (own === was.current) return;
    was.current = own;
    if (!own || quiet.current || !ready() || off() !== 0) return;
    hop(HOST);
    setLine(SETS[kindNow()].name + ' it is.');
    later(() => setLine(null), 2300);
    if (still) return;
    ring.current.cheer = kindNow();
    go();
  }, [own]);

  /* until somebody chooses: the ring goes round once, quickly, and rests, and then the line on the table closes (not while the
     table is away, a sheet is open, or the visitor is at one of the three). And who goes on to the next room without choosing keeps the one
     that is in the middle, with no hop and no sheet. (Not before the room has stood there with the table ready: the
     page may be opened further down the story, with this room already put away, and then nobody has been asked yet) */
  useEffect(() => {
    if (!asking) return;
    let idle = 0, turns = 0;
    const once = !still;                                       /* where nothing moves the ring just goes on, a place every few seconds */
    /* the page is scrolled with the mouse lying in the middle of the window, which is where the three stand */
    let moved = -1e9, px = -1, py = -1;
    const move = (e: PointerEvent) => { if (e.clientX === px && e.clientY === py) return; if (px >= 0) moved = performance.now(); px = e.clientX; py = e.clientY; };
    addEventListener('pointermove', move, { passive: true });
    const touched = () => !!document.querySelector('#tour .whoTalk :is(button:focus-visible,button:active)')
      || performance.now() - moved < LIES && !!document.querySelector('#tour :is(.whoLit,.dialText):hover');
    const id = window.setInterval(() => {
      const gone = off();
      if (gone === null || sheet()) { idle = 0; return; }
      if (gone > .02) {
        idle = 0;
        /* (not before the room is gone: the question would vanish from it in the middle of the slide) */
        if (seen.current && gone > .98) { quiet.current = true; setLine(null); keepKind(); }
        return;
      }
      if (!ready()) { idle = 0; since.current = 0; setLine(l => (l === WAIT ? null : l)); return; }   /* (gone back up: the next time it is the question again) */
      seen.current = true;
      since.current ||= performance.now();
      if (touched()) { if (!once || turns < 3) idle = 0; return; }
      if (held.current && performance.now() - held.current < STARE) { idle = 0; shut.current?.style.setProperty('--shut', '0'); return; }   /* it has been held: the crew looks up, nothing turns, and the line opens again: there is time */
      idle += 150;
      if (once && turns >= 3) {
        shut.current?.style.setProperty('--shut', String(Math.min(1, idle / SHUT)));
        if (idle >= SHUT) setKind(kindNow());
        return;
      }
      if (idle < (once ? LAP : TURN)) return;
      idle = 0;
      measure.current();
      turns++;
      if (once && turns >= 3) setRest(true);
      setKind(KINDS[(KINDS.indexOf(kindNow()) + 1) % KINDS.length], 'table');
    }, 150);
    return () => { clearInterval(id); removeEventListener('pointermove', move); };
  }, [asking]);

  /* somebody goes on without having chosen. The room gives and springs back, the crew turns round, the three jump */
  useEffect(() => {
    if (!asking || still) return;                /* a page that stops and shows no movement looks broken */
    const room = stage.current!.closest<HTMLElement>('.room')!;
    let back = 0;
    const stop = guardRoom(() => {
      if (!ready() || (off() ?? 1) > .002) { roomsFollow(); return true; }
      const now = performance.now();
      seen.current = true;
      since.current ||= now;
      if (!held.current && now - since.current < READ) return false;   /* a second push while the page was still arriving */
      if (held.current && now - held.current < CAUGHT) return false;
      if (held.current) { roomsFollow(); return true; }
      held.current = now;
      room.classList.remove('whoHeard');
      setLine(WAIT);
      face(room, true);
      clearTimeout(back);
      back = window.setTimeout(() => face(room, false), STARE);
      lean(room, [2, 0, 1].map(n => things.current[KINDS[mod(ring.current.to + n, 3)]]));
      return false;
    });
    /* the tabs lead out of the room too */
    const tab = (e: MouseEvent) => {
      const to = (e.target as Element | null)?.closest?.<HTMLElement>('#tour .tabs [data-room]:not([data-room="0"])');
      if (!to || !e.isTrusted || roomNow() !== 0) return;
      wanted.current = +to.dataset.room!;
      if (mayLeave()) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    };
    const key = (e: KeyboardEvent) => {
      if ((e.key !== 'ArrowRight' && e.key !== 'End') || roomNow() !== 0 || !(e.target as Element | null)?.closest?.('#tour .tabs') || mayLeave()) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    };
    addEventListener('keydown', key, true);
    addEventListener('click', tab, true);
    return () => { stop(); removeEventListener('click', tab, true); removeEventListener('keydown', key, true); clearTimeout(back); face(room, false); setLine(was => (was === WAIT ? null : was)); };
  }, [asking]);

  /* one of the three is pressed: it is the one, it comes into the middle, and the tour goes on with it, to the next room (or to the
     one whose tab was pressed when the visitor was held). Not when the crew took it (the line): nobody pressed. The sheet is for
     who comes back and presses the same one again.
     (Each of the three is its own button, so what is pressed is what is taken, wherever the ring has carried it since.
     One that is still on its way is not in the middle yet: a second, quick press on it opens nothing) */
  const press = (k: Kind) => {
    const r = ring.current, mid = k === kindNow() && Math.abs(r.at - r.to) < .05;
    if (mid && kindOwn() && mine.current) { if (!onward.current) open(); return; }   /* (a double press: it is on its way already) */
    clearTimeout(onward.current);
    setKind(k);
    const to = held.current && performance.now() - held.current < SOON ? wanted.current : 1;
    mine.current = true;
    onward.current = window.setTimeout(() => { onward.current = 0; wanted.current = 1; if (ready() && off() === 0) document.querySelector<HTMLElement>(`#tour .tabs [data-room="${to}"]`)?.click(); }, still ? 0 : ONWARD);
    timers.current.push(onward.current);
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
    <div ref={stage} className="whoTalk pickOn" data-pick={own ? 'done' : 'offer'}>
      <div className="whoStage" style={{ '--spacing': FAR } as CSSProperties}>
        <div className="whoRing" role="group" aria-label={ASK}>
          {KINDS.map(k => {
            const set = SETS[k], mid = k === kind;
            return (
              <button key={k} ref={el => { things.current[k] = el; }} type="button" className="whoLit" data-thing={k} data-mid={mid ? '' : undefined} aria-pressed={mid && own}
                aria-haspopup={mid && own ? 'dialog' : undefined} aria-label={`${set.name}: ${set.thing}` + (mid && own ? '. Paste your link' : '')} onClick={() => press(k)}>
                {/* the picture of the one in the middle is where the traveller jumps from (jump.ts) */}
                <span className="whoJump"><img ref={mid ? pic : undefined} src={set.obj} alt="" draggable={false} /></span>
              </button>
            );
          })}
        </div>
        <span className="dialLine" aria-hidden="true" />
        {closing && <span className={'dialLine pickShut' + (closes ? '' : ' gone')} ref={shut} aria-hidden="true" />}
        {KINDS.map(k => (
          <button className="dialText" key={k} ref={el => { captions.current[k] = el; }}
            type="button" data-label={k} data-center={k === kind ? '' : undefined}
            aria-pressed={k === kind && own} aria-haspopup={k === kind && own ? 'dialog' : undefined} onClick={() => press(k)}>
            {SETS[k].name}
          </button>
        ))}
      </div>
      <Says text={line ?? (asking ? ASK : null)} at={over(seats[HOST])} />
      <TableTop />
    </div>
  );
}

/** The answers in the sheet: what is promoted can still be changed there. */
function Answers({ kind }: { kind: Kind | null }) {
  return (
    <div className="whoSet" role="group" aria-label={ASK}>
      {KINDS.map(k => (
        <button key={k} type="button" className="whoCard" aria-pressed={kind === k} onClick={() => setKind(k)}>
          <span className="whoThing"><img src={SETS[k].obj} alt="" draggable={false} /></span>
          <b>{SETS[k].name}</b>
          <i className="whoDot"><Tick /></i>
        </button>
      ))}
    </div>
  );
}

const part = (name: string) => Object.assign(document.createElement('div'), { className: name });

export default function TablePick() {
  const [layer, setLayer] = useState<Element | null>(null);
  /* what is promoted counts as answered once it is the visitor's own: until then the table is only showing the three in turn */
  const now = useKind(), own = useKindOwn(), kind = own ? now : null;
  /* two parts that are put into the sheet each time it opens: the engine empties the sheet when it closes */
  const cards = useMemo(() => part('whoCards'), []), fold = useMemo(() => { const f = part('whoFold'); f.append(part('')); return f; }, []);
  const answer = useRef(kind);
  answer.current = kind;

  useLayoutEffect(() => setLayer(document.querySelector('#tour .r0 .layer')), []);

  /* the sheet's field asks for what was chosen; until something is chosen it stays folded away */
  const suit = (focus = false) => {
    const box = document.querySelector<HTMLElement>('#lightbox')!, field = box.querySelector<HTMLInputElement>('.newLink input');
    if (!cards.isConnected || !field) return;
    const kind = answer.current, words = kind && fieldFor(kind);
    box.dataset.who = kind ?? '';
    fold.inert = !words;
    if (!words) return;
    field.placeholder = words.hint;
    field.setAttribute('aria-label', words.label);
    box.querySelector('.newLink button')?.setAttribute('aria-label', 'Start free with ' + words.hint.slice(6));
    if (focus) field.focus({ preventScroll: true });
  };
  /* an answer has changed: the field follows. The caret goes to the field
     when the field comes up, not each time an answer is changed after that */
  useEffect(() => { suit(fold.inert); }, [kind]);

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
      if (fold.inert) box.querySelector<HTMLElement>('.whoCard')?.focus({ preventScroll: true });
    };
    const watch = new MutationObserver(() => { if (box.matches('.newProject.studioSheet') && !cards.isConnected) dress(); });
    watch.observe(box, { childList: true });
    /* the engine refuses a bad link with "Enter a product link…": say which link, when it is not a product's */
    const refused = (e: Event) => {
      const field = e.target as HTMLInputElement, kind = answer.current;
      if (!cards.isConnected || fold.inert || !kind || kind === 'product' || !field.matches?.('.newLink input') || !field.validity.customError) return;
      field.setCustomValidity(kind === 'app' ? 'Enter an app link, like example.com/app.' : 'Enter a profile link, like example.com/you.');
    };
    box.addEventListener('invalid', refused, true);
    /* closed: the engine gives the focus back to its own button, which is put away here; the thing in the middle stands in for it */
    const closed = () => {
      if (!box.dataset.who && !box.classList.contains('whoSheet')) return;
      delete box.dataset.who;
      /* (or one of the three that is no longer the one in the middle: another was taken in the sheet) */
      const lamp = document.querySelector<HTMLElement>('#tour .whoLit[data-mid]'), at = document.activeElement;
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
    layer?.querySelector<HTMLElement>('.whoLit[data-mid]')?.focus({ preventScroll: true });
    layer?.querySelector<HTMLElement>('.tableLink')?.click();
  };

  return (
    <>
      {layer && createPortal(<Table open={fromTable} />, layer)}
      {createPortal(<Answers kind={kind} />, cards)}
    </>
  );
}
