/* Screen 3: the canvas's own breakdown card, held in front of the wall. Its upper part is a window: the wall runs past
   behind it, and stops with the hit in it (Story.tsx does the running, fills the bars and marks the beat that plays).
   The crew is small here and stands where each has something to do: on the edge, round the corner, at the line that is
   being read. Whoever's page of the card is open gets up and says who they are.
   The card can be handled in three ways (?card=scrub, only while it is being tried out): see WAYS. */
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import type { Vars } from '../../components/parts';
import { comparison, studioTeam } from '../../data/site';
import { files, M } from '../../media';
import { calm } from '../hero/clock';

export const HIT = 2, BIRD = 3;
const { beats } = comparison.find(c => c.id === HIT)!;
/* the three beats of the piece that is shown: when each starts in the loop on this page (it runs a little fast), and what the card says */
export const TIMES = [0, .6, 1.4, 2.3];
const clock = (beat: number) => '0:0' + beat;
const NOTES = ['Too close to tell where you are.', 'It keeps opening up, so you keep watching.', 'The detail it hid, saved for last.'];
/* and what it is made of: its part in the piece, the shot, what the camera does, how many are still watching when it ends.
   That share, the loops and the shares below are stand-ins until the real figures are in */
const FACTS: [part: string, shot: string, camera: string, stay: number][] = [['Hook', 'Close-up', 'Locked off', 97], ['Build', 'One take', 'Pulls back', 93], ['Payoff', 'Whole city', 'Holds', 89]];
const TOTALS = [[FACTS[2][3] + '%', 'Finish rate'], ['2.4×', 'Avg. loops'], ['318K', 'Shares']];   /* the views are on the clip */

/* how the card is handled. tabs: it leafs through its pages until a click takes over. scrub: the clip is where the
   pointer is, across it or along the bars. tap: a beat a page, and a tap on the clip goes on to the next, as in a story */
export const WAYS = { tabs: '翻页', scrub: '拖动', tap: '点按' } as const;
type Way = keyof typeof WAYS;
const DWELL = 2.6;                                             /* tap: seconds a beat stays before the next comes by itself */
/** What the card asks of the clip. Story.tsx, which runs the clip, reads it every frame and writes back where it is
    (u: seconds into the loop, n: the beat). hold: it stays at that second. beat: it plays that beat and waits. seek: it
    jumps there and runs on. since < 0 asks Story for the time. */
export const play = { u: 0, n: 0, hold: null as number | null, beat: null as number | null, since: 0, seek: null as number | null, dwell: 0 };
const pickedWay = (): Way => { const w = new URLSearchParams(location.search).get('card') ?? ''; return w in WAYS ? w as Way : 'tabs'; };

const PAGES = {
  hook: { who: 4, line: 'Start too close to tell where you are.', why: 'One second in, there is already a question.' },
  idea: { who: 0, line: 'Hide one detail. Save it for the last shot.', why: 'Works for an app, a product or a person.' },
  script: { who: 5, line: '', why: '' },
  breakdown: { who: 2, line: '', why: '' }
} as const;
type Page = keyof typeof PAGES;
const SCRIPT = ['Open on one detail, edge to edge.', 'Pull back. No cut.', 'Show the whole thing. Stop there.'];
const TOUR: [Page, number][] = [['breakdown', 2600], ['hook', 1600], ['idea', 1600], ['script', 1800]];

/* who stands where: x and foot in the card's pixels (316 wide; wide: the same where the card lies on its side, 703 × 586), h how tall, side the way they turn to look at the hit,
   at: which edge cuts them off when they only peep out */
const PLACES: { who: number; x: number; y: number; wide: [number, number]; h: number; side: number; at?: string; lean?: number }[] = [
  { who: 4, x: 50, y: 3, wide: [70, 3], h: 82, side: 2, at: 'edge' }, { who: 0, x: 158, y: 30, wide: [330, 30], h: 96, side: 0, at: 'top' }, { who: BIRD, x: 266, y: 3, wide: [622, 3], h: 78, side: 0, at: 'edge' },
  { who: 7, x: 324, y: 222, wide: [711, 196], h: 88, side: 1, at: 'right', lean: 14 }, { who: 5, x: -10, y: 392, wide: [-10, 330], h: 92, side: 2, at: 'left', lean: -12 },
  { who: 6, x: -30, y: 574, wide: [-14, 592], h: 82, side: 2 }, { who: 1, x: 342, y: 574, wide: [648, 600], h: 72, side: 1 }, { who: 2, x: 340, y: 0, wide: [728, 0], h: 96, side: 1, at: 'line' }
];
const name = (who: number) => studioTeam.find(([id]) => id === who)![1];

export default function Decode({ views }: { views: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [way, setWay] = useState(pickedWay);
  const [page, setPage] = useState<Page>('breakdown'), [found, setFound] = useState(false), [mine, setMine] = useState(false);
  useEffect(() => {
    const card = root.current!, wall = card.closest('.stWall')!;
    const hear = (e: Event) => { const on = (e as CustomEvent<boolean>).detail; setFound(on); setPage('breakdown'); setMine(false); delete card.dataset.held; };
    wall.addEventListener('hit', hear);
    return () => wall.removeEventListener('hit', hear);
  }, []);
  /* the way is kept in the address; a new one starts the card afresh */
  useEffect(() => {
    play.hold = play.beat = play.seek = null; play.dwell = way === 'tap' ? DWELL : 0;
    setPage('breakdown'); setMine(false);
    const url = new URL(location.href);
    if (way === 'tabs') url.searchParams.delete('card'); else url.searchParams.set('card', way);
    if (url.href !== location.href) history.replaceState(history.state, '', url);
  }, [way]);
  /* it leafs through its own pages until someone takes over */
  useEffect(() => {
    if (!found || mine || calm() || way === 'tap') return;
    const i = TOUR.findIndex(([p]) => p === page), id = setTimeout(() => setPage(TOUR[(i + 1) % TOUR.length][0]), TOUR[i][1]);
    return () => clearTimeout(id);
  }, [found, mine, page, way]);
  const { line, why } = PAGES[page];

  const take = () => { setMine(true); setPage('breakdown'); };
  /* to a beat: a story is stepped there and waits, otherwise the clip jumps there and runs on */
  const go = (i: number) => { if (way === 'tap') { play.beat = i; play.since = -1; } else play.seek = TIMES[i]; take(); };
  const key = (i: number) => (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(i); } };
  /* scrub: the clip is where the pointer is; let go and it runs on from there. Over a line of the breakdown it shows that beat */
  const drag = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect(), f = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    play.beat = null; play.hold = Math.min(1, Math.max(0, f * 1.08 - .04)) * (TIMES[3] - .01);
    root.current!.style.setProperty('--at', String(f)); root.current!.dataset.held = '1';
    if (!mine || page !== 'breakdown') take();
  };
  const drop = () => { if (play.hold != null) { play.seek = play.hold; play.hold = null; } delete root.current!.dataset.held; };
  const scrub = found && way === 'scrub' ? { onPointerDown: drag, onPointerMove: drag, onPointerLeave: drop, onPointerCancel: drop } : {};
  const over = (i: number) => way !== 'scrub' ? {} : {
    onPointerEnter: (e: PointerEvent) => { if (e.pointerType === 'mouse') { play.beat = i; play.since = -1; take(); } },
    onPointerLeave: () => { if (play.beat === i) { play.beat = null; play.seek = TIMES[i + 1] % TIMES[3]; } }
  };
  /* tap: the right of the clip goes on, its left edge goes back */
  const step = (e: MouseEvent<HTMLElement>) => { const r = e.currentTarget.getBoundingClientRect(); go((play.n + (e.clientX - r.left < r.width * .3 ? 2 : 1)) % 3); };
  const to = (by: number) => (e: MouseEvent) => { e.stopPropagation(); go((play.n + by) % 3); };

  return (
    <div ref={root} className="stCard" data-page={page} data-way={way}>
      <div className="dcWindow" {...scrub} onClick={found && way === 'tap' ? step : undefined}>
        <span className="stViews"><img src={M + 'round-play.svg'} alt="" />{views} views</span>
        {way === 'scrub' && <><i className="dcHead" /><span className="dcHint" aria-hidden="true">Drag to scrub</span></>}
        {way === 'tap' && found && <>
          <button type="button" className="dcStep" aria-label="Previous beat" onClick={to(2)}><svg viewBox="0 0 10 16" aria-hidden="true"><path d="M8 2 2 8l6 6" /></svg></button>
          <button type="button" className="dcStep next" aria-label="Next beat" onClick={to(1)}><svg viewBox="0 0 10 16" aria-hidden="true"><path d="m2 2 6 6-6 6" /></svg></button>
        </>}
      </div>
      <div className="dcPanel">
        <div className="dcSegs" aria-hidden="true" {...scrub}>{beats.map((b, i) => <span key={b} style={{ flexGrow: TIMES[i + 1] - TIMES[i] }}><i /></span>)}</div>
        <p className="dcRead" aria-hidden={found}>Looking for the pattern</p>
        <div className="dcBody" inert={!found}>
          <p className="dcSmall"><b className="dcNow">{beats[0]}</b><span>{beats.length} beats · {clock(3)}</span></p>
          <h3>It hides one detail until the last shot.</h3>
          <div className="dcTabs" role="group" aria-label="Breakdown card">
            {(Object.keys(PAGES) as Page[]).map(p => <button key={p} type="button" aria-pressed={p === page} onClick={() => { setPage(p); setMine(true); }}>{p}</button>)}
          </div>
          <div className="dcPage" key={page}>
            {page === 'breakdown' ? beats.map((b, i) => (
              <div className="dcRow" key={b} role="button" tabIndex={0} onClick={() => go(i)} onKeyDown={key(i)} {...over(i)}>
                <b>{b}<i>{FACTS[i][0]}</i></b><span>{clock(i)}–{clock(i + 1)}</span><em>{NOTES[i]}</em>
                <div className="dcFacts"><div><small>Shot</small>{FACTS[i][1]}</div><div><small>Camera</small>{FACTS[i][2]}</div><div><small>Still watching</small>{FACTS[i][3]}%</div></div>
              </div>
            )) : page === 'script' ? SCRIPT.map((s, i) => (
              <div className="dcRow" key={s}><b>{s}</b><span>{clock(i)}</span></div>
            )) : <><strong>{line}</strong><p>{why}</p></>}
          </div>
          <p className="dcStats">{TOTALS.map(([n, what]) => <span key={what}><b>{n}</b><small>{what}</small></span>)}</p>
        </div>
      </div>
      {found && createPortal(
        <div className="dcWays" role="group" aria-label="拆解卡片的玩法">
          <b>卡片的玩法</b>
          {(Object.keys(WAYS) as Way[]).map(w => <button key={w} type="button" aria-pressed={w === way} onClick={() => setWay(w)}>{WAYS[w]}</button>)}
        </div>, document.body)}
      <ul className="dcCrew">
        {PLACES.map(({ who, x, y, wide, h, side, at, lean = 0 }, i) => (
          <li key={who} data-at={at} data-crew={who} className={found && PAGES[page].who === who ? 'busy' : undefined} style={{ '--x': x, '--y': y, '--wx': wide[0], '--wy': wide[1], '--h': h, '--lean': lean + 'deg', '--d': i * .8 } as Vars}>
            <span className={who === BIRD ? 'stHome' : 'stFig'}>
              <img src={files['a' + who + 0]} alt="" draggable={false} />
              <img className="side" src={files['a' + who + side]} alt="" draggable={false} />
            </span>
            <b>{name(who)}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}
