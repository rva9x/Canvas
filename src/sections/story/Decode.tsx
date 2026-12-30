/* Screen 3: the canvas's own breakdown card, held in front of the wall. Its upper part is a window: the wall runs past
   behind it, and stops with the first clip in it (Story.tsx does the running, plays the clip and says which scene is on).
   The clips are the site's (2mv.ai/services, "decode viral patterns"; cases.ts): one plays under a line that reads it from
   top to bottom, is stamped "decoded" at its end, and the next of the three comes up from below, as in a feed (reel.ts).
   They can be pulled, swiped or wheeled up and down; two arrows at the clip's side say so (Yiru, 2026-12-29: from one video to
   the next is up and down, not left and right; there was a little wheel of their pictures: "这里只要上下箭头就行").
   The panel is the card of a pattern or a video on the pinned canvas (artifact "2mv Pinned Canvas"; CanvasCard.tsx is the
   same card further down the page): the bar of its beats, each in its colour, the line that names the one that plays, one
   title, hook / idea / script / breakdown, and its tags. Yiru, 2026-12-29: that is the breakdown UI; only the clip changes.
   The crew is small here and stands where each has something to do: on the edge, round the corner, at the scene that is
   being read. Whoever's page of the card is open gets up and says who they are.
   It leafs through its own pages with the clip, until a click takes over. */
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { Vars } from '../../components/parts';
import { studioTeam } from '../../data/site';
import { files } from '../../media';
import { calm } from '../hero/clock';
import { CASES, LONG, start } from './cases';
import { handle, Reel } from './reel';

export const BIRD = 3;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** What the card asks of the clip. Story.tsx, which runs the clips, reads it every frame and writes back where it is
    (u: seconds into the clip, n: the scene). film: which of the three. seek: it jumps to that second and runs on. stay:
    somebody is reading a page of this clip, so it starts over at its end and the next does not come. grab: a hand has
    the clips, so none comes by itself. */
export const play = { film: 0, u: 0, n: 0, stay: false, grab: false, seek: null as number | null };
/** What Story says when it changes (the event "scene" on the wall). done: the clip is through. */
export type Live = { film: number; n: number; done: boolean };

/* the pages, and who made each */
const PAGES = { hook: 4, idea: 0, script: 5, breakdown: 2 } as const;
type Page = keyof typeof PAGES;
/* what it leafs through while a clip plays, and from which second of the clip on */
const TOUR: [Page, number][] = [['breakdown', 0], ['hook', 3.8], ['idea', 5.5], ['script', 7.2]];

/** a hook with its slots: "{X:one face}" is a dashed chip */
const Hook = ({ text }: { text: string }) => (
  <p className="dcHook">
    {text.split(/(\{[XY]:[^}]*\})/).map((s, i) => {
      const slot = /^\{([XY]):([^}]*)\}$/.exec(s);
      return slot ? <span key={i} className={slot[1]}><b>{slot[1]}</b>{slot[2]}</span> : s;
    })}
  </p>
);

/* who stands where: x and foot in the card's pixels (316 wide; wide: the same where the card lies on its side, 703 × 586), h how tall, side the way they turn to look at the hit,
   at: which edge cuts them off when they only peep out */
const PLACES: { who: number; x: number; y: number; wide: [number, number]; h: number; side: number; at?: string; lean?: number }[] = [
  { who: 4, x: 50, y: 3, wide: [70, 3], h: 82, side: 2, at: 'edge' }, { who: 0, x: 158, y: 30, wide: [330, 30], h: 96, side: 0, at: 'top' }, { who: BIRD, x: 266, y: 3, wide: [622, 3], h: 78, side: 0, at: 'edge' },
  { who: 7, x: 324, y: 222, wide: [711, 196], h: 88, side: 1, at: 'right', lean: 14 }, { who: 5, x: -10, y: 392, wide: [-10, 330], h: 92, side: 2, at: 'left', lean: -12 },
  { who: 6, x: -30, y: 574, wide: [-14, 592], h: 82, side: 2 }, { who: 1, x: 342, y: 574, wide: [648, 600], h: 72, side: 1 }, { who: 2, x: 340, y: 0, wide: [728, 0], h: 96, side: 1, at: 'line' }
];
const name = (who: number) => studioTeam.find(([id]) => id === who)![1];

export default function Decode() {
  const root = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState<Page>('breakdown'), [found, setFound] = useState(false), [mine, setMine] = useState(false);
  const [{ film, n, done }, setLive] = useState<Live>({ film: 0, n: 0, done: false });
  const still = calm(), reel = useRef<Reel>(null);
  useLayoutEffect(() => {
    const slots = [...root.current!.querySelectorAll<HTMLElement>('.dcSlot')];
    /* those that wait show their first picture */
    const r = reel.current = new Reel(slots, still, () => slots.forEach((s, i) => { const v = s.querySelector('video')!; if (i !== r?.film && v.readyState && v.currentTime) v.currentTime = 0; }));
    return () => r.stop();
  }, []);
  /* the next clip has come by itself; one that was dealt (below) is on its way already */
  useLayoutEffect(() => { const r = reel.current!; if (!found) r.jump(film); else if (r.film !== film) r.go(1); else r.show(); }, [film, found]);
  useEffect(() => {
    const wall = root.current!.closest('.stWall')!;
    const hear = (e: Event) => { setFound((e as CustomEvent<boolean>).detail); setPage('breakdown'); setMine(false); };
    const tell = (e: Event) => setLive((e as CustomEvent<Live>).detail);
    wall.addEventListener('hit', hear); wall.addEventListener('scene', tell);
    return () => { wall.removeEventListener('hit', hear); wall.removeEventListener('scene', tell); };
  }, []);
  /* it leafs through its own pages, from the breakdown on with every clip, until someone takes over */
  const leafs = found && !mine && !still;
  useLayoutEffect(() => {                                      /* before it is painted: the next clip never shows on the last one's page */
    if (!leafs) return;
    const turn = () => setPage(TOUR.reduce<Page>((p, [name, from]) => (play.u >= from ? name : p), 'breakdown'));
    turn();
    const id = setInterval(turn, 100);
    return () => clearInterval(id);
  }, [leafs, film]);
  useEffect(() => { play.stay = mine && page !== 'breakdown'; }, [mine, page]);
  const { scenes, whole, title, hook, idea, script, tags } = CASES[film];
  const until = (i: number) => scenes[i + 1]?.shown ?? whole;

  const take = () => { setMine(true); setPage('breakdown'); };
  const go = (i: number) => { play.seek = start(play.film, i); take(); };
  const key = (i: number) => (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(i); } };
  /* to another of the three clips; the page that is open stays open */
  const deal = (by: number) => { play.film = (play.film + by + CASES.length) % CASES.length; play.seek = 0; reel.current!.go(by); setMine(true); };
  useEffect(() => (found ? handle(root.current!.querySelector('.dcWindow')!, reel.current!, deal, on => { play.grab = on; }) : undefined), [found]);
  /* once, soon after the card is up: a glimpse of the clip below */
  useEffect(() => { if (!found || mine) return; const id = setTimeout(() => reel.current!.lift(), 1500); return () => clearTimeout(id); }, [found, mine]);

  return (
    <div ref={root} className="stCard" data-page={page}>
      <div className="dcWindow">
        <div className={'dcLens' + (done ? ' done' : '')} aria-hidden="true">
          {CASES.map((c, i) => <div key={c.src} className={'dcSlot' + (film === i ? ' now' : '')}><video className="dcFilm" src={c.src} poster={c.thumb} muted playsInline preload={found || !i ? 'auto' : 'none'} /><i className="dcScan" /></div>)}
          <span className="dcDone">decoded</span>
          <i className="dcDot" />
        </div>
        {found && <div className="dcPager" role="group" aria-label={`Video ${film + 1} of ${CASES.length}`}>
          <button type="button" aria-label="Previous video" onClick={() => deal(-1)}><svg viewBox="0 0 16 10" aria-hidden="true"><path d="m2 8 6-6 6 6" /></svg></button>
          <button type="button" aria-label="Next video" onClick={() => deal(1)}><svg viewBox="0 0 16 10" aria-hidden="true"><path d="m2 2 6 6 6-6" /></svg></button>
        </div>}
      </div>
      <div className="dcPanel">
        {/* no scene is drawn shorter than a sixth of the clip */}
        <div className="dcSegs" aria-hidden="true">{scenes.map((s, i) => <span key={i} data-k={i} style={{ flexGrow: Math.max(start(film, i + 1) - s.at, LONG * .16) }}><i /></span>)}</div>
        <p className="dcRead" aria-hidden={found}>Looking for the pattern</p>
        <div className="dcBody" inert={!found} onFocus={e => { if (e.target.matches(':focus-visible')) setMine(true); }}>
          <p className="dcSmall" data-k={n}><b>{n + 1}/{scenes.length} · {scenes[n].phase}</b><span>{scenes.length} beats · {clock(whole)}</span></p>
          <h3 key={film}>{title}</h3>
          <div className="dcTabs" role="group" aria-label="Breakdown card">
            {(Object.keys(PAGES) as Page[]).map(p => <button key={p} type="button" aria-pressed={p === page} onClick={() => { setPage(p); setMine(true); }}>{p}</button>)}
          </div>
          <div className="dcPage" key={page}>
            {page === 'breakdown' ? scenes.map((s, i) => (
              <div className={'dcRow' + (i === n ? ' now' : '')} data-k={i} key={i} role="button" tabIndex={0} onClick={() => go(i)} onKeyDown={key(i)}>
                <b>{s.phase}</b><span>{clock(s.shown)}–{clock(until(i))}</span><em>{s.title.join(' ')}</em>
              </div>
            )) : page === 'script' ? script.map((s, i) => (
              <div className={'dcRow' + (i === n ? ' now' : '')} data-k={i} key={s}><span>{clock(scenes[i].shown)}</span><em>{s}</em></div>
            )) : page === 'hook' ? <Hook text={hook} /> : <p>{idea}</p>}
          </div>
          <p className="dcFoot">{tags.map(t => <span key={t}><i>#</i>{t}</span>)}</p>
        </div>
      </div>
      <ul className="dcCrew">
        {PLACES.map(({ who, x, y, wide, h, side, at, lean = 0 }, i) => (
          <li key={who} data-at={at} data-crew={who} className={found && PAGES[page] === who ? 'busy' : undefined} style={{ '--x': x, '--y': y, '--wx': wide[0], '--wy': wide[1], '--h': h, '--lean': lean + 'deg', '--d': i * .8 } as Vars}>
            <span className="stFig">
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
