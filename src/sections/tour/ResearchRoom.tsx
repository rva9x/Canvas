/* The research room, second on the tour: stills roll past a glass until ten references come to rest,
   three get ticked, and the matching templates show.
   In the local preview every post on the roll is about what is promoted (story/kind.ts): the skincare bottle, the app or the creator. */
import { useEffect, useRef } from 'react';
import { Arrow, LineIcon } from '../../components/icons';
import { comparison, reels, scanReel } from '../../data/site';
import { draw } from '../story/film';
import ResearchPost, { useKindWall } from './ResearchPost';
import Room, { Workers, type Figure } from './Room';
import TemplatePicks from './TemplatePicks';
import { vistaPreview } from './finish';

/* The researcher and the reviewer, one on each side of the glass */
const CAST: Figure[] = [[2, 2, 14.8, 16.8], [3, 1, 85.2, 16.7]];

/* The stills that pass where the wall keeps the library's posts */
const PASSING = [
  's5', 's13', 's7', 's15', 'source10_5',
  'source2_5', 's2', 's9', 's14', 's12',
  's8', 's1', 's0', 's10', 's3',
  's15', 's5', 's6', 's9', 's2',
];

/* Four rows of stills pass before the two rows of five selectable posts. */
const roll = [...PASSING, ...scanReel];

/* The tick on a chosen reference */
const TICK = '<path stroke-width="3.4" d="m5 12 4 4L19 6"/>';

/** The roll behind the glass. Its last two rows are the references of `scanReel`, which can be ticked;
    a clip that is in `comparison` shows the first still of its sequence instead of its cover.
    Where the wall is about what is promoted, each of the thirty places shows that kind's post instead. The places and
    their buttons stay the same ones when the kind changes (the engine holds them): only pictures and texts change. */
function ReferenceRoll() {
  const wall = useKindWall();
  return (
    <div className="refRoll" role="group" aria-label="Select your references">
      {roll.map((item, i) => {
        if (typeof item !== 'number') return (
          <span key={'still-' + i} className="refTile" aria-hidden="true">
            <ResearchPost poster={item} post={wall?.passing[i]} passes />
          </span>
        );
        const id = item, post = wall?.reel[id];
        /* every clip in `scanReel` is one of the `reels` */
        const entry = comparison.find(c => c.id === id), name = reels.find(r => r[0] === id)![1];
        return (
          <button key={id} data-source={id} className="refTile" aria-label={'Select ' + (post ? '@' + post.by + ', ' + post.says : name) + ' reference'} aria-pressed="false">
            <ResearchPost poster={entry ? entry.seq[0] : 'cover' + id} post={post} />
            <i>
              <LineIcon path={TICK} />
            </i>
          </button>
        );
      })}
    </div>
  );
}

/** The clips play once the room stands (data-stood, engine/site.js) and the roll slows down (the class "slows"): the ten that can
    be ticked, then the three covers in their place. Each one that starts takes some time from whatever moves, so they start one
    after the other, and what only passes stays a picture. A hidden tab and an open sheet pause them. */
function useResearchPlayback() {
  const study = useRef<HTMLDivElement>(null);
  const wall = useKindWall();
  useEffect(() => {
    const room = study.current, pin = room?.closest<HTMLElement>('.tourpin');
    if (!room || !pin || !wall) return;
    /* so many <video>s in sight would hold the page at 30 frames a second: each is drawn on its post's canvas (story/film.ts) */
    type Clip = { pic: HTMLCanvasElement; cover: boolean; film?: HTMLVideoElement; stop?: () => void };
    const clips = Array.from(room.querySelectorAll<HTMLCanvasElement>('canvas[data-clip]'), (pic): Clip => ({ pic, cover: !!pic.closest('.shortList') }));
    const visible = new Set<Element>();
    const reduce = matchMedia('(prefers-reduced-motion: reduce)'), dialogs = document.getElementsByTagName('dialog');
    let queue: Clip[] = [], timer = 0;
    const next = () => {
      const c = queue.shift();
      timer = c ? window.setTimeout(next, 70) : 0;
      if (!c) return;
      if (!c.film) {
        c.film = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, src: c.pic.dataset.clip! });
        c.stop = draw(c.film, c.pic);
      }
      c.film.play().catch(() => { /* its still remains if it may not play by itself */ });
    };
    const update = () => {
      const active = pin.dataset.stood === '1' && !document.hidden && !reduce.matches && !Array.prototype.some.call(dialogs, d => d.open);
      const picks = room.classList.contains('showPicks'), slows = room.classList.contains('slows');
      queue = [];
      for (const c of clips) {
        if (active && visible.has(c.pic) && c.cover === picks && (picks || slows)) { if (c.film?.paused ?? true) queue.push(c); }
        else c.film?.pause();
      }
      if (!timer) next();
    };
    const observer = new IntersectionObserver(entries => {
      for (const { target, intersectionRatio } of entries) {
        if (intersectionRatio > 0.3) visible.add(target);
        else visible.delete(target);
      }
      update();
    }, { threshold: [0, 0.3] });
    clips.forEach(c => observer.observe(c.pic));
    const state = new MutationObserver(update);
    state.observe(pin, { attributes: true, attributeFilter: ['data-stood'] });
    state.observe(room, { attributes: true, attributeFilter: ['class'] });
    state.observe(document.body, { attributes: true, attributeFilter: ['open'], subtree: true });
    document.addEventListener('visibilitychange', update);
    reduce.addEventListener('change', update);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      state.disconnect();
      document.removeEventListener('visibilitychange', update);
      reduce.removeEventListener('change', update);
      clips.forEach(({ film, stop }) => { stop?.(); film?.pause(); film?.removeAttribute('src'); film?.load(); });
    };
  }, [wall]);
  return study;
}

export default function ResearchRoom({ order }: { order: number }) {
  const study = useResearchPlayback();
  return (
    <Room
      order={order}
      art={4}
      numbered={false}
      onGlass={!vistaPreview && (
        <>
          <button type="button" className="sourceLink" aria-haspopup="dialog">
            References <Arrow />
          </button>
          <button type="button" className="openLibrary" aria-haspopup="dialog">
            Browse templates <Arrow />
          </button>
        </>
      )}
    >
      <div className="study" ref={study}>
        <div className="optic refGlass">
          <div className="refWindow">
            <ReferenceRoll />
            {/* the line of light that sweeps down the roll */}
            <div className="scanRay" />
          </div>
          {!vistaPreview && <TemplatePicks />}
        </div>
        {vistaPreview && <TemplatePicks />}
      </div>
      <Workers cast={CAST} />
    </Room>
  );
}
