/* The canvas screen in five seconds (Flow.tsx puts it in the frame; Yiru, 2026-12-29: "设置为默认").
   Yiru, 2026-12-29: "与其说粗暴的加速前置流程，有什么办法能让全流程在5s内优雅又不rush的呈现呢？", and to the plan for it: "按推荐的走".
   Nothing is sped up: what a hand does (drawing round, pressing, waiting) is left out, and only what changes is shown. One
   thing, in a view that never moves, changes five times, and all of it is about the one film that stands on the right:
     0    – .9   the references and the assets slide into two stacks
     .7   – 1.5  a line runs to the plan, which is filled in already
     1.4  – 2.9  the plan's card grows the round table; the references are passed round; one sentence is said
     2.8  – 3.6  the table goes back into the card, and the script is on it: five lines
     3.5  – 4.2  every line opens into its pencil panel, where it stands
     4.2  – 5    colour runs through the five from left to right and on into the film, which begins to play
   Then it rests while the film plays once, and begins again. A step pressed under the frame: it goes to the
   moment that step is complete (STOP), stands there for a while (STAY) and plays on; to the next step it just plays.
   The cards are the canvas's own (measured on canvas-embed.html: plan, room, script, shot list), drawn here.
   All of it is one function of time (draw).
   The clock stands still while the page is on its way and while the screen is out of sight.
   The film is FinalCut.tsx's (.flCut, with .in once it has landed); on it lies a pencil panel of its first picture (.ffVeil), which
   goes along when it flies on. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { files } from '../../media';
import { back, smooth } from '../hero/timeline';
import { useKindSet, type Kind } from './kind';
import { onTravel, travelling } from './travel';
import './flow-five.css';

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, f: number) => a + (b - a) * f;
/* both ends soft, and all of the way in the middle */
const glide = (u: number) => (u < .5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2);
const land = (u: number) => 1 - (1 - u) ** 4;
const at = (t: number, a: number, b: number, ease: (u: number) => number = smooth) => ease(clamp((t - a) / (b - a)));

/* the stage: 1120 wide, y from its middle. It is scaled to the part of the frame that is not the film's */
const WIDE = 1120, HIGH = 580;
/* a change of picture: the old one goes, the other comes (seconds) */
const OUT = .18, IN = .3;
const FIRST = -.6, DONE = 5, REST = 5.8, LAST = DONE + REST, AGAIN = LAST + .45;
const STEP_AT = [.7, 1.45, 2.75, 3.45, DONE];
const STOP = [0, 1.24, 2.24, 3.4, 4.2], STAY = [1, 3, 3, 3, 1.6];

const PIC = { w: 134, h: 188, gap: 20 };
const TILT = [-1.6, 1.1, -.9, 1.4, -1.2, 1, -1.5];
const GROUP = { x: 167, w: 290, h: 141 };
/* a stack: how far from its middle, and how far it leans. The first reference lies under the other three */
const STACK: [dx: number, lean: number][] = [[0, -3], [-18, -9], [-3, 0], [15, 9], [-18, -9], [-3, 0], [15, 9]];
const REF_X = GROUP.x - 74, ASSET_X = GROUP.x + 74;

/* the one card, and what it is one after the other: its middle, top, width, height, corners */
const MID = 733;
const PLAN = { top: -154, w: 352, h: 309, r: 26 }, BLOCK = { top: -244, w: 314, h: 176, r: 25 };
const SCRIPT = { top: -186, w: 722, h: 384, r: 22 }, SHOTS = { top: -174, w: 722, h: 356, r: 22 };
const LEFT = MID - SCRIPT.w / 2, ROW = 62, HEAD = 62;
const SHOT = { w: 131, h: 233, gap: 9.75 };
const DISC = { rx: 257, ry: 119, y: 80 };

/* who is at the table: number, the pose they sit in, where their feet are, how tall they are */
const CREW: [who: number, pose: number, x: number, y: number, tall: number][] = [
  [0, 0, 0, -12, 98], [2, 2, -254, 58, 112], [1, 1, 256, 58, 104], [5, 3, -160, 238, 112], [7, 3, 160, 238, 104]
];
/** by their numbers: from here they go on into their badges (ScreenLinks.tsx) */
export const AT_TABLE = CREW.map(([who]) => who);
const SAYS: Record<Kind, string> = { product: 'One drop. Follow it down.', app: 'That face. Start there.', person: 'No photos. Except one.' };

const Spark = () => <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 .8 7.3 4.7 11.2 6 7.3 7.3 6 11.2 4.7 7.3 .8 6 4.7 4.7Z" /></svg>;
const Down = () => <svg className="ffDown" viewBox="0 0 10 10" aria-hidden="true"><path d="m2.4 3.8 2.6 2.6 2.6-2.6" /></svg>;

/** still: only its last picture. jump: the step that was pressed */
export default function FlowFive({ still, jump, frame, onStep }: { still: boolean; jump: { to: number } | null; frame: React.RefObject<HTMLDivElement | null>; onStep: (n: number) => void }) {
  const root = useRef<HTMLDivElement>(null), veil = useRef<HTMLElement>(null), set = useKindSet();
  const [over, setOver] = useState<HTMLElement | null>(null);
  const tell = useRef(onStep), press = useRef<(i: number) => void>(null);
  tell.current = onStep;
  const file = set.film.file.replace(/\.\w+$/, '').replace(/-/g, ' '), title = file[0].toUpperCase() + file.slice(1);

  useLayoutEffect(() => setOver(frame.current?.parentElement?.querySelector<HTMLElement>('.flPic') ?? null), [frame]);

  useLayoutEffect(() => {
    const box = root.current!, board = frame.current!, holder = board.parentElement!;
    const one = (s: string) => box.querySelector<HTMLElement>(s)!, all = (s: string) => [...box.querySelectorAll<HTMLElement>(s)];
    const stage = one('.ffStage'), card = one('.ffCard'), pics = all('.ffPic'), group = one('.ffGroup'), pills = all('.ffPill'), lock = one('.ffLock');
    const wire = one('.ffWire'), wire2 = one('.ffWire.b'), port = one('.ffPort'), port2 = one('.ffPort.b');
    const plan = one('.ffPlan'), send = one('.ffSend'), block = one('.ffBlock'), head = one('.ffHead'), names = all('.ffLab'), make = one('.ffMake'), named = one('.ffHead strong');
    const bar = one('.ffBar'), rows = all('.ffRow'), caps = all('.ffCap'), shots = all('.ffShot');
    const colour = shots.map(n => n.querySelector<HTMLElement>('.ffColour')!), pencil = shots.map(n => n.querySelector<HTMLElement>('.ffPencil')!), chips = shots.map(n => n.querySelector<HTMLElement>('b')!);
    const table = one('.ffTable'), skins = [...table.querySelectorAll<SVGPathElement>('.ffSkin')], ring = table.querySelector<SVGGElement>('.ffRing')!, arc = table.querySelector<SVGEllipseElement>('.ffArc')!;
    const shade = one('.ffShade'), crew = all('.ffWho'), reels = all('.ffReel'), bubble = one('.ffSay');
    const cut = () => holder.querySelector<HTMLElement>('.flCut');

    /* a place: its middle at x, y */
    const put = (n: HTMLElement, x: number, y: number, s = 1, r = 0) => { n.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${r.toFixed(2)}deg) scale(${s.toFixed(4)})`; };
    const seen = (n: HTMLElement | SVGElement, v: number) => { n.style.opacity = v.toFixed(3); n.style.visibility = v > .002 ? 'visible' : 'hidden'; };

    let filmX = WIDE + 30, t = still ? DONE : FIRST, step = -1, played = false;
    /* the way to a pressed step: where it stops and for how long; or, if it is not just ahead, a change of picture (cross: how far the old one is gone, lift: how far the pencil panel is back over the film) */
    let stop: number | null = null, stay = 0, swap: { to: number; j: number } | null = null, cross = 0, lift = 0;

    const fit = () => {
      const w = box.clientWidth, h = box.clientHeight, film = cut(), from = board.getBoundingClientRect();
      if (!w || !h) return;
      /* (on a phone the film stands over the frame's corner, not on the board) */
      const place = film?.getBoundingClientRect(), beside = !!place && place.top > from.top, room = beside ? w * .8 : w;
      /* a small still is of the shot list alone */
      const near = still && room / WIDE < .6;
      const s = near ? Math.min(room / 760, h / 450) : Math.min(room / WIDE, h / HIGH, 1.5), x = near ? room / 2 - MID * s : (room - WIDE * s) / 2, y = h / 2 + (near ? 18 : 10) * s;
      stage.style.transform = `translate(${x}px,${y}px) scale(${s})`;
      filmX = beside ? (place!.left - from.left - x) / s : WIDE + 30;
      draw();
    };

    const draw = () => {
      const T = t, away = at(T, LAST, LAST + .4);
      seen(stage, (1 - away) * (1 - cross));

      /* 1. the seven, and their two stacks */
      pics.forEach((n, i) => {
        const asset = i > 3, k = asset ? i - 4 : i, g = at(T, .04 + i * .028, .74 + i * .028, glide), [dx, lean] = STACK[i];
        const x0 = 31 + PIC.w / 2 + i * (PIC.w + PIC.gap), x1 = (asset ? ASSET_X : REF_X) + dx;
        put(n, mix(x0, x1, g), mix(asset ? -3 : 3, 0, g) - 24 * Math.sin(Math.PI * g), mix(1, .47, g), mix(TILT[i], lean, g));
        seen(n, at(T, FIRST + i * .04, FIRST + .3 + i * .04));
        n.style.zIndex = String(2 + k);
        n.style.setProperty('--says', String(1 - at(T, .02, .3)));
      });
      const round = at(T, .5, .9, land);
      seen(group, round); group.style.transform = `translate(${GROUP.x}px,0px) scale(${mix(.9, 1, round)})`;
      pills.forEach((n, i) => { const v = at(T, .62 + i * .08, .92 + i * .08); seen(n, v); put(n, i ? ASSET_X : REF_X, -GROUP.h / 2, mix(.7, 1, back(v))); });
      const l = at(T, .74, .98); seen(lock, l); put(lock, GROUP.x, 0, mix(.6, 1, l));

      /* the card: plan → the block over the table → script → shot list */
      const born = at(T, .84, 1.24, land), up = at(T, 1.44, 1.94, glide), down = at(T, 2.68, 3.14, glide), list = at(T, 3.5, 3.98, glide);
      const size = (['top', 'w', 'h', 'r'] as const).map(k => mix(mix(mix(PLAN[k], BLOCK[k], up), SCRIPT[k], down), SHOTS[k], list));
      const [top, w, h, r] = size, flat = 1 - clamp(up * 4) * (1 - down);
      card.style.transform = `translate(${MID - w / 2}px,${top}px) scale(${mix(.9, 1, born)})`;
      card.style.width = w + 'px'; card.style.height = h + 'px'; card.style.borderRadius = r + 'px';
      seen(card, born); card.style.setProperty('--flat', String(flat));

      /* 2. the line, and the plan */
      const reach = at(T, .66, 1.02, glide), end = MID - w / 2;
      wire.style.transform = `translate(${GROUP.x + GROUP.w / 2}px,0px)`; wire.style.width = Math.max(0, (end - GROUP.x - GROUP.w / 2) * reach) + 'px'; seen(wire, reach > 0 ? 1 : 0);
      seen(port, born * flat); put(port, end, 0, mix(.4, 1, born)); port.style.setProperty('--of', down > .5 ? (list > .5 ? 'var(--ffGreen)' : 'var(--ffBlue)') : 'var(--ffGrey)');
      seen(plan, at(T, .92, 1.2) * (1 - at(T, 1.42, 1.58)));
      const press = Math.sin(Math.PI * at(T, 1.24, 1.46)); send.style.scale = String(1 - .07 * press);

      /* 3. the table. Its disc comes out from under the card */
      const f = at(T, 1.48, 2, land) * (1 - at(T, 2.66, 3.04, glide)), bottom = top + h;
      seen(table, f > .004 ? 1 : 0); seen(shade, f);
      if (f > .004) {
        const half = w / 2, wide = Math.sqrt(f), rx = mix(half * .96, DISC.rx, wide), ry = mix(5, DISC.ry, f), cy = mix(bottom - 12, DISC.y, f);
        const ax = rx * .7786, ay = cy - ry * .6275, neck = Math.min(ay, Math.max(top + 30, ay - 106 * f)), run = ay - neck;
        const side = (q: number) => `${(MID + q * half).toFixed(1)}`;
        const d = `M${side(-1)} ${top + 30}V${neck.toFixed(1)}C${side(-1)} ${(neck + run * .62).toFixed(1)} ${(MID - mix(half, ax, .087)).toFixed(1)} ${(neck + run * .785).toFixed(1)} ${(MID - ax).toFixed(1)} ${ay.toFixed(1)}`
          + `A${rx.toFixed(1)} ${ry.toFixed(1)} 0 1 0 ${(MID + ax).toFixed(1)} ${ay.toFixed(1)}C${(MID + mix(half, ax, .087)).toFixed(1)} ${(neck + run * .785).toFixed(1)} ${side(1)} ${(neck + run * .62).toFixed(1)} ${side(1)} ${neck.toFixed(1)}V${top + 30}Z`;
        skins.forEach((p, i) => { p.setAttribute('d', d); p.setAttribute('transform', `translate(0 ${[13.8, 12.4, 0][i] * f})`); });
        ring.setAttribute('transform', `translate(${MID} ${cy.toFixed(1)}) scale(${(rx / DISC.rx).toFixed(4)} ${(ry / DISC.ry).toFixed(4)})`);
        seen(ring, clamp(f * 2 - 1)); arc.style.strokeDashoffset = String(100 * (1 - at(T, 1.9, 2.62, u => u)));
        shade.style.transform = `translate(${MID}px,${cy + ry * .72}px) scale(${rx / DISC.rx},${ry / DISC.ry})`;
      }
      seen(block, at(T, 1.62, 1.84) * (1 - at(T, 2.62, 2.76)));

      crew.forEach((n, i) => {
        const [, , sx, sy, tall] = CREW[i], brain = !i, go = at(T, 2.56 + i * .035, 3.04 + i * .035, glide);
        const px = LEFT + 42 + i * 47, py = top + 12, small = 52;
        /* he comes up on the plan before the others are there, and hops off it on to his seat */
        const hop = brain ? at(T, 1.5, 1.96, glide) : 1, pop = brain ? at(T, .98, 1.24) : at(T, 1.68 + i * .055, 2 + i * .055);
        const fx = brain ? mix(MID + PLAN.w / 2 - 50, MID + sx, hop) : MID + sx, fy = brain ? mix(PLAN.top + 10, sy, hop) - 34 * Math.sin(Math.PI * hop) : sy;
        const x = mix(fx, px, go), y = mix(fy, py, go) - (brain ? 52 : 90) * Math.sin(Math.PI * go), s = mix(brain ? mix(56, tall, hop) : tall, small, go) / 100;
        put(n, x, y, s * mix(.4, 1, back(pop)), go > 0 && go < 1 ? (i % 2 ? 9 : -9) * Math.sin(Math.PI * go) : 0);
        seen(n, clamp(pop * 3));
        n.classList.toggle('front', go > .5);
        n.style.zIndex = go > .56 ? '3' : i > 2 ? '14' : brain ? '9' : '12';
      });

      /* the references go round: they come off their stack, and move on by one */
      const next = at(T, 2.24, 2.58, glide), gone = at(T, 2.54, 2.74);
      reels.forEach((n, i) => {
        const c = at(T, 1.62 + i * .06, 2.1 + i * .06, glide), p = i - 1 - next, far = Math.abs(p), s = far < 1 ? mix(1, .77, far) : mix(.77, .5, clamp(far - 1));
        put(n, mix(REF_X, MID + p * 86, c), mix(0, 32, c) - 46 * Math.sin(Math.PI * c), mix(.6, s, c) * mix(1, .7, gone), 0);
        seen(n, clamp(c * 5) * (1 - gone) * clamp(2 - far)); n.style.zIndex = String(11 - Math.round(far)); n.style.setProperty('--in', String(clamp(1 - far)));
      });
      const say = at(T, 2.02, 2.24) * (1 - at(T, 2.5, 2.62));
      seen(bubble, say); bubble.style.transform = `translate(${MID + 58}px,-104px) scale(${mix(.86, 1, back(say))})`;

      /* 4. the script */
      const read = at(T, 2.86, 3.08);
      seen(head, read); named.style.marginLeft = mix(72, 92, list) + 'px'; seen(names[0], 1 - at(T, 3.56, 3.72)); seen(names[1], at(T, 3.6, 3.78));
      seen(bar, read * (1 - at(T, 3.46, 3.6)));
      rows.forEach((n, i) => {
        const c = at(T, 2.88 + i * .06, 3.2 + i * .06, land), o = at(T, 3.4 + (4 - i) * .035, 3.54 + (4 - i) * .035);
        seen(n, c * (1 - o)); n.style.transform = `translate(${LEFT}px,${SCRIPT.top + HEAD + i * ROW + mix(14, 0, c)}px)`;
      });

      /* 5. the shot list: the small picture of every line opens */
      const X = mix(LEFT, LEFT + SHOTS.w, at(T, 4.22, 4.74, u => mix(u, smooth(u), .5)));
      shots.forEach((n, i) => {
        const c = at(T, 2.88 + i * .06, 3.2 + i * .06, land), g = at(T, 3.46 + (4 - i) * .045, 4 + (4 - i) * .045, glide);
        const sx = LEFT + 14 + SHOT.w / 2 + i * (SHOT.w + SHOT.gap), sy = SHOTS.top + 56 + SHOT.h / 2;
        put(n, mix(LEFT + 36, sx, g), mix(SCRIPT.top + HEAD + ROW / 2 + i * ROW + mix(14, 0, c), sy, g), mix(.245, 1, g));
        seen(n, c); seen(pencil[i], at(T, 2.98 + i * .05, 3.2 + i * .05)); seen(chips[i], at(T, 3.96, 4.14));
        const p = clamp((X - (sx - SHOT.w / 2)) / SHOT.w);
        seen(colour[i], p > 0 ? 1 : 0); colour[i].style.clipPath = `inset(0 ${((1 - p) * 100).toFixed(1)}% 0 0)`;
      });
      caps.forEach((n, i) => { const v = at(T, 3.88 + i * .02, 4.12 + i * .02); seen(n, v); n.style.transform = `translate(${LEFT + 14 + i * (SHOT.w + SHOT.gap)}px,${SHOTS.top + 56 + SHOT.h + 9 + mix(6, 0, v)}px)`; });
      seen(make, at(T, 3.84, 4.04)); make.style.scale = String(1 - .07 * Math.sin(Math.PI * at(T, 4.2, 4.4)));

      /* …and on into the film */
      const right = MID + SHOTS.w / 2, on2 = at(T, 3.96, 4.2);
      wire2.style.transform = `translate(${right}px,0px)`; wire2.style.width = Math.max(0, (filmX - right) * on2) + 'px'; seen(wire2, on2 > 0 ? 1 : 0);
      seen(port2, on2); put(port2, right, 0, mix(.4, 1, on2));
      if (veil.current) {
        const p = at(T, 4.74, DONE), v = Math.max(away, lift);
        veil.current.style.clipPath = p >= 1 ? 'none' : `inset(0 0 0 ${(p * 100).toFixed(1)}%)`;
        veil.current.style.opacity = String(p >= 1 ? v : 1);
      }

      const now = T >= DONE ? 5 : STEP_AT.findIndex(s => T < s);
      if (now !== step) { step = now; if (!still) tell.current(now); }
    };

    press.current = i => {
      const to = STOP[i];
      /* it is just ahead: it plays on to there. Otherwise the picture changes */
      if (swap || t > to || i > step + 1) swap = { to, j: OUT * cross };
      stop = to; stay = STAY[i];
    };

    /* the clock */
    let id = 0, last = 0, share = 0;
    const tick = (now: number) => {
      id = requestAnimationFrame(tick);
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      const film = cut(), here = !film || film.classList.contains('in');
      holder.classList.toggle('ffOn', here);
      if (!here || travelling() || (t <= FIRST && share < .7 && stop === null)) return;
      if (swap) {
        swap.j += dt;
        if (swap.j < OUT) { cross = smooth(swap.j / OUT); lift = cross; }
        else { if (t !== swap.to) { t = swap.to; played = false; } cross = 1 - smooth(clamp((swap.j - OUT) / IN)); lift = 0; if (!cross) swap = null; }
        draw(); return;
      }
      if (stop !== null && t >= stop) { stay -= dt; if (stay > 0) return; stop = null; }
      t = stop === null ? t + dt : Math.min(stop, t + dt);
      if (t >= AGAIN) { t = FIRST; played = false; }
      /* the film starts at its beginning, under its pencil panel, just before the colour gets there */
      if (!played && t > 4.68) { played = true; const v = film?.querySelector('video'); if (v) { v.currentTime = 0; v.play().catch(() => {}); } }
      /* nothing moves while it rests */
      if (t < DONE + .1 || t >= LAST) draw();
    };
    const run = (go: boolean) => { if (go && !id) { last = performance.now(); id = requestAnimationFrame(tick); } else if (!go && id) { cancelAnimationFrame(id); id = 0; } };
    /* out of sight it goes back to its beginning, but not before the page stands: whoever turns round on the way finds it as it was */
    const rewind = () => {
      if (share >= .02 || travelling() || (t === FIRST && stop === null)) return;
      t = FIRST; played = false; step = -1; stop = swap = null; cross = lift = 0; holder.classList.remove('ffOn'); draw();
    };
    const io = new IntersectionObserver(es => { share = es[es.length - 1].intersectionRatio; rewind(); run(share >= .02); }, { threshold: [0, .02, .3, .7, .9] }), off = onTravel(rewind);
    const ro = new ResizeObserver(fit);
    if (!still) io.observe(board);
    ro.observe(board); const film = cut(); if (film) ro.observe(film);
    fit();
    return () => { run(false); io.disconnect(); off(); ro.disconnect(); holder.classList.remove('ffOn'); };
  }, [frame, over, still]);

  useEffect(() => { if (jump) press.current?.(jump.to); }, [jump]);

  /* a picture is there before it is needed */
  useEffect(() => { [...set.board.map(b => b.img), ...set.board.map((_, i) => shotOf(set.board[i].img)), ...CREW.map(([who]) => files['a' + who + 0])].forEach(src => { new Image().src = src; }); }, [set]);

  return (
    <div ref={root} className="ff" role="img" aria-label="Four references and three assets become a plan, the crew talks it through, and it comes back as a five-line script, five storyboard panels and the finished film.">
      <div className="ffStage" aria-hidden="true">
        <i className="ffWire" /><i className="ffWire b" />
        <div className="ffGroup" />
        {[...set.wall.slice(0, 4).map(p => [p.img, p.says] as const), ...set.looks.map(src => [src, ''] as const)].map(([src, says], i) => (
          <div key={i} className={'ffPic' + (says ? '' : ' own')}><img src={src} alt="" /><em>{says ? 'video' : 'image'}</em>{says && <p>{says}</p>}</div>
        ))}
        <b className="ffPill">Reference <i>4</i></b><b className="ffPill">Asset <i>3</i></b>
        <i className="ffLock"><svg viewBox="0 0 16 16"><path d="M4.6 7.2h6.8a.9.9 0 0 1 .9.9v3.7a.9.9 0 0 1-.9.9H4.6a.9.9 0 0 1-.9-.9V8.1a.9.9 0 0 1 .9-.9ZM5.7 7.2V5.4a2.3 2.3 0 0 1 4.6 0v1.8" /></svg></i>

        <i className="ffShade" />
        <svg className="ffTable" width="1" height="1">
          <path className="ffSkin c" /><path className="ffSkin b" /><path className="ffSkin a" />
          <g className="ffRing"><ellipse rx="234" ry="91" /><ellipse className="ffArc" rx="234" ry="91" pathLength="100" /></g>
        </svg>

        <div className="ffCard">
          <div className="ffPlan">
            <strong>Plan a video</strong>
            <p><span>Write</span><u>1<Down /></u><s><b className="f">script</b>video</s><span>in</span><u className="v"><i className="ffUs" />English<Down /></u></p>
            <p><span>for</span><u>2mv<Down /></u><span>thinking</span><u className="v"><i className="ffLv" />Balanced<Down /></u></p>
            <p><span>filmed by</span><s>AI<b>both</b>you</s><span>edited by</span><u className="ai"><Spark />AI</u></p>
            <small>from <b>4</b> references · <b>3</b> assets</small>
            <div><em>{set.first}</em><span className="ffSend">Write 1 script<i><svg viewBox="0 0 14 14"><path d="M7 11V3.2M3.7 6.4 7 3.1l3.3 3.3" /></svg></i></span></div>
          </div>
          <div className="ffBlock">
            <b className="ffTag">plan a video</b>
            <p><span>Writing</span><u>1 script</u><span>in</span><u className="v"><i className="ffUs" />English</u></p>
            <p><span>for</span><u>2mv</u><span>thinking</span><u>Balanced</u></p>
          </div>
          <div className="ffHead">
            <b className="ffLab blue"><Spark />script</b><b className="ffLab green"><Spark />shot list</b><strong>{title}</strong>
            <span className="ffMake"><Spark />generate video</span>
          </div>
          <div className="ffBar">{set.lines.map((_, i) => <i key={i} />)}</div>
        </div>
        <i className="ffPort" /><i className="ffPort b" />

        {set.lines.map((line, i) => <div key={i} className="ffRow"><b>{i + 1}</b><p>{line}</p></div>)}
        {set.board.map((b, i) => (
          <div key={i} className="ffShot"><img className="ffPencil" src={b.img} alt="" /><img className="ffColour" src={shotOf(b.img)} alt="" /><b>{'0' + (i + 1)}</b></div>
        ))}
        {set.lines.map((line, i) => <p key={i} className="ffCap">{line}</p>)}

        {set.wall.slice(0, 4).map((p, i) => <div key={i} className="ffReel"><img src={p.img} alt="" /></div>)}
        {CREW.map(([who, pose], i) => (
          <div key={who} className="ffWho" data-flow-who={who} data-flow-brain={i ? undefined : ''}><i /><img src={files['a' + who + pose]} alt="" />{pose > 0 && <img className="f" src={files['a' + who + 0]} alt="" />}</div>
        ))}
        <div className="ffSay"><b>The Brain</b>{SAYS[set.id]}</div>
      </div>
      {over && createPortal(<i ref={veil} className="ffVeil" aria-hidden="true"><img src={set.board[0].img} alt="" /></i>, over)}
    </div>
  );
}

/** the finished picture of a pencil panel: the same moment of the film */
function shotOf(board: string) { return board.replace('-board-', '-shot-'); }
