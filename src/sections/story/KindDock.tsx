/* What is promoted can be changed in every room: a small Dock in the corner of the room's frame, top right
   (Yiru, 2026-12-29: she drew three circles there, "每一屏 … 从 brainstorm research 到 edit 都可以去切换"; three white
   discs with a black ring and a lime name were "不够 Apple Design"; of three ways in glass she took the Mac's Dock).
   The three things stand on a glass shelf; the nearer the pointer the larger they are, and the others make room; the
   chosen one has a dot.
   In the first room the three stand on the table and are changed there (TablePick.tsx), so the corner opens with the
   second room: the same three are not offered twice on one screen.
   They hang in the frame, not in a room: the rooms slide by behind them.
   A press: the thing jumps out of the corner to where the visitor's thing stands (Yours.tsx; in the edit room, into
   the screen), and as it lands the room starts over with it (kind.ts tells the rooms and the engine). Styles: kind-dock.css. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { calm } from '../hero/clock';
import { smooth } from '../hero/timeline';
import { KINDS, SETS, kindNow, roomNow, setKind, useKind, type Kind } from './kind';
import './kind-dock.css';

/* AIR: how long a thing is in the air (ms). STEPS: how finely its way is drawn. BODY: how much of its square picture a
   thing fills (kind.ts). GROW: how much larger a thing is right under the pointer, and REACH: how far that is felt, in
   places. NAMED: how long a name stays after a press with a finger (ms) */
const AIR = 520, STEPS = 16, BODY = .72, GROW = .42, REACH = 1.9, NAMED = 1400;
const LAND: Keyframe[] = [{ scale: '1.13 .85' }, { scale: '.96 1.05', offset: .45 }, { scale: '1 1' }];
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** The thing jumps from its button into the room; `land` is called once, when it is there or has been stopped. */
function jump(k: Kind, from: DOMRect, layer: HTMLElement, land: () => void) {
  const screen = roomNow() === 4, goal = document.querySelector<HTMLElement>(screen ? '#tour .display .stYours.film' : '.traveler .stYours');
  const b = goal?.getBoundingClientRect(), box = layer.getBoundingClientRect();
  if (calm() || roomNow() < 1 || !b?.width || document.hidden) { land(); return null; }
  /* both ends as the middle and the size of the square picture, seen from the layer */
  const side = screen ? b.width * .9 : b.width, first = from.width / BODY;
  const ax = from.left + from.width / 2 - box.left, ay = from.top + from.height / 2 - box.top;
  const bx = b.left + b.width / 2 - box.left, by = b.top + b.height / 2 - box.top;
  const img = Object.assign(new Image(), { decoding: 'sync', src: SETS[k].obj, alt: '', className: 'kdFly' });   /* (sync: it is there with its first frame) */
  img.style.width = img.style.height = side + 'px';
  layer.append(img);
  const lean = bx < ax ? -1 : 1;
  const way = Array.from({ length: STEPS + 1 }, (_, i): Keyframe => {
    const u = i / STEPS, e = smooth(u), air = Math.sin(Math.PI * u), size = mix(first, side, e) / side;
    /* it hops up first and falls into its place */
    const x = mix(ax, bx, e), y = mix(ay, by, u ** 1.9) - air * box.height * .05;
    return {
      transform: `translate(${(x - side / 2).toFixed(1)}px,${(y - side / 2).toFixed(1)}px) rotate(${(lean * 24 * air).toFixed(1)}deg) scale(${(size * (1 - air * .05)).toFixed(3)},${(size * (1 + air * .05)).toFixed(3)})`,
      opacity: screen && u > .8 ? String((1 - u) / .2) : '1'
    };
  });
  const run = img.animate(way, { duration: AIR, fill: 'both' });
  let done = false;
  const end = (gone = false) => {
    if (done) return;
    done = true;
    /* (the visitor has gone on: it fades where it is) */
    if (gone) { run.pause(); img.animate([{ opacity: 0 }], { duration: 120, fill: 'forwards' }).finished.then(() => img.remove(), () => {}); } else img.remove();
    land();
    if (screen || gone) return;
    /* it is there already: in place of the new thing's own entrance it gives where it has come down */
    const pic = document.querySelector<HTMLElement>('.traveler .stYours > img');
    pic?.getAnimations().forEach(a => a.finish());
    pic?.animate(LAND, { duration: 360, easing: 'cubic-bezier(.3,0,.4,1)' });
  };
  run.finished.then(() => end(), () => {});
  return { drop: () => { done = true; run.cancel(); img.remove(); }, end };
}

/** The first pictures of what each of the three brings into the rooms, unpacked while nothing else is to be done: a change must
    not hold the room up. */
const READY: HTMLImageElement[] = [];
function fetchAll() {
  if (READY.length) return;
  for (const k of KINDS) for (const src of [SETS[k].film.poster, SETS[k].film.strip, ...SETS[k].board.map(b => b.img)]) READY.push(Object.assign(new Image(), { src }));
  let i = 0;
  const idle = window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 60));
  const next = () => { READY[i++]?.decode().catch(() => {}).finally(() => idle(next)); };
  next();
}

/** its category in one word: Physical, Digital, Personal */
const word = (k: Kind) => SETS[k].name.split(' ')[0];

function Dock({ layer }: { layer: HTMLElement }) {
  const kind = useKind(), [next, setNext] = useState<Kind | null>(null), [open, setOpen] = useState(false);
  const [named, setNamed] = useState<Kind | null>(null);       /* whose name is said: the one under the pointer, or in focus */
  const row = useRef<HTMLDivElement>(null), keys = useRef<Partial<Record<Kind, HTMLButtonElement | null>>>({});
  const flight = useRef<ReturnType<typeof jump>>(null), hush = useRef(0), box = useRef<{ left: number; wide: number } | null>(null);
  const shown = next ?? kind;                                  /* the dot answers at once, the room when the thing has landed */

  useLayoutEffect(() => {
    const pin = document.querySelector<HTMLElement>('#tour .tourpin')!;
    const follow = () => {
      setOpen(roomNow() >= 1);
      box.current = null;
      /* gone on to another room with a thing in the air: it has been chosen all the same */
      flight.current?.end(true);
    };
    const watch = new MutationObserver(follow);
    watch.observe(pin, { attributes: true, attributeFilter: ['data-scene'] });
    follow();
    return () => watch.disconnect();
  }, []);
  useEffect(() => () => { flight.current?.drop(); clearTimeout(hush.current); }, []);
  useEffect(() => { if (!open) return; const id = setTimeout(fetchAll, 1200); return () => clearTimeout(id); }, [open]);

  const press = (k: Kind) => {
    if (k === shown) return;
    flight.current?.drop();
    flight.current = null;
    if (k === kindNow()) { setNext(null); return; }            /* back to what the room still shows */
    setNext(k);
    const pic = keys.current[k]!.querySelector('img')!;
    flight.current = jump(k, pic.getBoundingClientRect(), layer, () => { flight.current = null; flushSync(() => { setNext(null); setKind(k); }); });
  };
  /* the arrows go to the next one and choose it, as in any group of which one is chosen */
  const key = (e: KeyboardEvent) => {
    const by = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!by || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.repeat) return;
    const to = KINDS[(KINDS.indexOf(shown) + by + 3) % 3];
    press(to);
    keys.current[to]?.focus({ preventScroll: true });
  };

  /* As in the Dock: the nearer the pointer the larger the thing (--m), and the others and the ends of the shelf move
     aside by as much (--dx, --l, --r, in px). All of it is seen only: the buttons keep their places, and what grows
     does so round the pointer, so what lies under it is always the button it presses */
  const near = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || calm()) return;
    /* (the buttons keep their places: asked for once, as the pointer comes) */
    if (!box.current) { const r = keys.current[KINDS[0]]!.getBoundingClientRect(); box.current = { left: r.left, wide: r.width }; }
    const { left, wide } = box.current, at = Math.min(2.999, Math.max(0, (e.clientX - left) / wide)), here = Math.floor(at), part = at - here;
    const more = KINDS.map((_, i) => GROW * Math.cos(Math.min(1, Math.abs(at - i - .5) / REACH) * Math.PI / 2) ** 2);
    /* what has been added between the pointer and the left end of place i */
    const upTo = (i: number) => { let n = 0; for (let j = here; j < i; j++) n += more[j]; for (let j = i; j < here; j++) n -= more[j]; return (n - more[here] * part) * wide; };
    KINDS.forEach((k, i) => {
      const css = keys.current[k]!.style;
      css.setProperty('--m', (1 + more[i]).toFixed(3));
      css.setProperty('--dx', (upTo(i) + more[i] * wide / 2).toFixed(2) + 'px');
    });
    row.current!.style.setProperty('--l', upTo(0).toFixed(2) + 'px');
    row.current!.style.setProperty('--r', (-upTo(3)).toFixed(2) + 'px');
  };
  const leave = () => {
    setNamed(null);
    box.current = null;
    ['--l', '--r'].forEach(v => row.current!.style.removeProperty(v));
    KINDS.forEach(k => ['--m', '--dx'].forEach(v => keys.current[k]!.style.removeProperty(v)));
  };
  const say = (k: Kind) => { clearTimeout(hush.current); setNamed(k); };

  return (
    <div ref={row} className="kdRow" data-open={open ? '' : undefined} inert={!open} role="radiogroup" aria-label="What are we promoting?"
      onKeyDown={key} onPointerMove={near} onPointerLeave={e => e.pointerType === 'mouse' && leave()}>
      {KINDS.map((k, i) => (
        <button key={k} ref={el => { keys.current[k] = el; }} type="button" role="radio" className="kdKey" style={{ '--i': i } as CSSProperties}
          aria-checked={k === shown} aria-label={SETS[k].name} tabIndex={k === shown ? 0 : -1} onClick={() => press(k)}
          onPointerEnter={e => e.pointerType === 'mouse' && say(k)}
          onPointerUp={e => { if (e.pointerType === 'mouse') return; say(k); hush.current = window.setTimeout(() => setNamed(null), NAMED); }}
          onFocus={e => e.currentTarget.matches(':focus-visible') && say(k)} onBlur={() => setNamed(null)}>
          <span className="kdPic"><img src={SETS[k].thumb} alt="" draggable={false} /></span>
          {named === k && <span className="kdTip" aria-hidden="true">{word(k)}</span>}
        </button>
      ))}
    </div>
  );
}

export default function KindDock() {
  const layer = useRef<HTMLDivElement>(null), [rail, setRail] = useState<HTMLElement | null>(null), [here, setHere] = useState<HTMLElement | null>(null);
  useLayoutEffect(() => setRail(document.querySelector<HTMLElement>('#tour .rail')), []);
  useLayoutEffect(() => setHere(layer.current), [rail]);
  return rail && createPortal(<div className="kindDock" ref={layer}>{here && <Dock layer={here} />}</div>, rail);
}
