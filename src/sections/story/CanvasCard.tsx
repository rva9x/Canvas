/* A pattern card of the pinned canvas (artifact "2mv Pinned Canvas"), drawn on the page as it is on the board: the same
   parts, the same sizes, the same words: the bar of the beats, hook / idea / script / breakdown, the views and tags.
   What is left out on the page, by Yiru's word (2026-12-29): the card before it is read, with its Decode button
   ("都展示decode好的"); the two more videos behind the picture, and the lean ("每一个放一个视频就好，然后正着放好了").
   What is added: the button that takes the template, in the top right corner ("应该是在卡片右上角直接放"), and at the front
   a taller picture and three numbers ("最中间的要稍微长一点，把这个视频拉开 … 多展示几个数据").
   One card speaks, the others are pictures ("这里太多、太杂、太乱了": nine cards each said all of it): to the side a card is
   its video and nothing else, and its button comes with the pointer. At the front what was said twice is gone too: the
   label "pattern", the line "Breakdown · 3 beats", the tags; the title is the short name the library uses.
   Every video looks like a post on TikTok, and says what it is about, as the first screen of 2mv.ai does it ("每一个视频都加上
   TikTok 的 UI，然后写一下 category"): its topic large over the picture, the column of buttons, the bar at the foot (TokUi).
   And drawn calmer than on the board ("好丑啊，不够apple design"): one typeface; one filled button; one beat in the window
   at a time, never half a line.
   Everything is in the card's own pixels (240 wide; 400 high, and 500 at the front); the ring says how big that is
   (zoom, set by TemplateRow.tsx). Styles: canvas-card.css. */
import { memo, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Img } from '../../components/parts';
import { files } from '../../media';
import { Icon, ICONS } from '../hero/toks';
import { BEAT_COLOURS, type CanvasTemplate } from './canvasCards';

const FACES = ['hook', 'idea', 'script', 'breakdown'] as const;
type Face = typeof FACES[number];

const clock = (s: number) => Math.floor(s / 60) + ':' + String(Math.round(s) % 60).padStart(2, '0');
/** when beat k begins, in seconds */
const startOf = (t: CanvasTemplate, k: number) => t.beats.slice(0, k).reduce((s, b) => s + b.d, 0);
const wholeOf = (t: CanvasTemplate) => startOf(t, t.beats.length);
/** the beat that is on at this share of the clip */
export const beatAt = (t: CanvasTemplate, share: number) => {
  const s = share * wholeOf(t), k = t.beats.findIndex((b, i) => s < startOf(t, i) + b.d);
  return k < 0 ? t.beats.length - 1 : k;
};
/** how many seconds of beat k have gone by at this share of the clip */
export const intoOf = (t: CanvasTemplate, k: number, share: number) => Math.max(0, share * wholeOf(t) - startOf(t, k));
/** where a beat begins, as a share of the clip */
export const shareOf = (t: CanvasTemplate, k: number) => startOf(t, k) / wholeOf(t);

/* (@__PURE__, here and at the card: the page that goes online has no ring, and is not to carry these along) */
const counts = /* @__PURE__ */ new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
const colour = (k: number) => ({ '--sc': BEAT_COLOURS[k % BEAT_COLOURS.length] }) as CSSProperties;

/** a hook with its slots: "{X:one face}" is a dashed chip */
const Hook = ({ text }: { text: string }) => (
  <p className="pnHook">
    {text.split(/(\{[XY]:[^}]*\})/).map((s, i) => {
      const slot = /^\{([XY]):([^}]*)\}$/.exec(s);
      return slot ? <span key={i} className="pnSlot" data-slot={slot[1]}><b>{slot[1]}</b>{slot[2]}</span> : s;
    })}
  </p>
);

const SAVE = 'M8.7 2.7h10.4c.9 0 1.6.7 1.6 1.6v16.1c0 .9-1 1.4-1.7.9l-5.1-3.6-5.1 3.6c-.7.5-1.7 0-1.7-.9V4.3c0-.9.7-1.6 1.6-1.6Z';
/** TikTok's own things on the video, and its topic. Pictures only: nothing here can be pressed */
const TokUi = ({ topic, clip }: { topic: string; clip: number }) => (
  <span className="pnTok" aria-hidden="true">
    <b>{topic}</b>
    <span className="pnRail">
      {[ICONS.like, ICONS.comment, SAVE, ICONS.share].map(d => <Icon key={d} d={d} />)}
      <i style={{ backgroundImage: `url(${files['cover' + clip]})` }} />
    </span>
    <span className="pnBarTok"><i /><i /><i className="add" /><i /><i /></span>
  </span>
);

/** the beat that plays: which one, how far it was when it was marked (s), and the how-many-th mark this is */
export type Mark = { k: number; into: number; n: number };
type Props = {
  item: CanvasTemplate;
  /** its clip, and what that is called */
  clip: number; name: string;
  /** it stands at the front of the ring; to the side a press on it brings it there, only the button in its corner works, once the pointer is on the card */
  front: boolean; views: string; sample: boolean;
  /** null: no beat is marked */
  mark: Mark | null;
  onBeat(clip: number, k: number): void;
};

/* (memo: when the ring turns or rests, only the cards are drawn again that have something else to show) */
export default /* @__PURE__ */ memo(function CanvasCard({ item, clip, name, front, views, sample, mark, onBeat }: Props) {
  const [face, setFace] = useState<Face>('breakdown');
  const page = useRef<HTMLDivElement>(null);
  const beat = mark ? mark.k : null;

  /* it has left the front: the next time it is there it shows its breakdown again */
  useEffect(() => {
    if (front) return;
    const id = setTimeout(() => setFace('breakdown'), 500);
    return () => clearTimeout(id);
  }, [front]);

  /* the text is a window: soft at an edge where there is more; the beat that plays stays in the middle of it, and it goes
     back to the first when none is marked: by then the card has left the front, or the window (TemplateRow.tsx) */
  useLayoutEffect(() => {
    const p = page.current!;
    let was = '';
    const edge = () => {
      const up = p.scrollTop > 2 ? '1' : '0', more = p.scrollHeight - p.clientHeight - p.scrollTop > 5 ? '1' : '0';
      if (up + more === was) return;
      was = up + more;
      p.style.setProperty('--up', up);
      p.style.setProperty('--more', more);
    };
    const size = new ResizeObserver(edge);
    size.observe(p);
    p.scrollTop = 0;
    edge();
    p.addEventListener('scroll', edge, { passive: true });
    return () => { size.disconnect(); p.removeEventListener('scroll', edge); };
  }, [face]);
  useEffect(() => {
    const p = page.current!, row = beat === null ? null : p.querySelector<HTMLElement>(`[data-k="${beat}"]`);
    if (beat === null) p.scrollTo({ top: 0 });
    if (!row) return;
    p.scrollTo({ top: row.offsetTop - (p.clientHeight - row.offsetHeight) / 2, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  }, [beat, face]);

  const time = (k: number) => clock(startOf(item, k)) + '–' + clock(startOf(item, k) + item.beats[k].d);
  return (
    <div className="pnCard" data-front={front}>
      <span className="pnBoard" />
      <div className="pnPic">
        <Img name={'cover' + clip} />
        <button type="button" className="pnPlay" tabIndex={front ? 0 : -1} data-preview-id={clip} aria-haspopup="dialog" aria-label={`Play ${name}, ${item.topic}, ${views} ${sample ? 'sample' : 'original'} views`} />
        <TokUi topic={item.topic} clip={clip} />
      </div>
      <button type="button" className="pnUse" tabIndex={front ? 0 : -1} data-template-id={clip} aria-label={'Use template · ' + name}>Use template</button>

      <div className="pnIn">
        <div className="pnRead" inert={!front}>
          <div className="pnBar" data-lit={beat !== null || undefined}>
            {item.beats.map((b, k) => (
              <button key={b.n} type="button" tabIndex={-1} aria-hidden="true" className={k === beat ? 'on' : ''} style={{ flex: b.d, '--d': b.d + 's', ...colour(k) } as CSSProperties} onClick={() => onBeat(clip, k)}>
                <i key={mark?.k === k ? mark.n : 'off'} style={mark?.k === k ? { '--at': -mark.into + 's' } as CSSProperties : undefined} />
              </button>
            ))}
          </div>
          <h3>{name}</h3>
          <div className="pnRest">
            <div className="pnTabs" role="group" aria-label="What was found">
              {FACES.map(f => <button key={f} type="button" className={f === face ? 'on' : ''} aria-pressed={f === face} onClick={() => setFace(f)}>{f}</button>)}
            </div>
            <div ref={page} className="pnPage" data-face={face}>
              {face === 'hook' && <Hook text={item.hook} />}
              {face === 'idea' && <p className="pnIdea">{item.idea}</p>}
              {face === 'script' && (
                <ol className="pnScript" data-lit={beat !== null || undefined}>
                  {item.beats.map((b, k) => <li key={b.n} data-k={k} className={k === beat ? 'on' : ''} style={colour(k)}><u>{clock(startOf(item, k))}</u><span>{b.q ? `“${b.q}”` : b.w}</span></li>)}
                </ol>
              )}
              {face === 'breakdown' && (
                <div className="pnBeats">
                  {item.beats.map((b, k) => (
                    <button key={b.n} type="button" data-k={k} className={k === beat ? 'on' : ''} style={colour(k)} onClick={() => onBeat(clip, k)}>
                      <b>{b.n}</b><u>{time(k)}</u><span>{b.q ? `“${b.q}”` : b.w}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="pnFold">
              <dl className="pnStats">
                {([['views', views], ['downloads', counts.format(item.got)], ['using it', counts.format(item.inUse)]] as const).map(([what, n]) => <div key={what}><dt>{what}</dt><dd>{n}</dd></div>)}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});
