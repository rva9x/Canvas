/* The canvas's own cards, as its design system writes them (classes mv-…, styled in public/styles/canvas.css inside .cvs).
   They show the page's duck example: the original pattern, two hooks, the script, the shot list, the finished video. */
import { useRef, type CSSProperties, type ReactNode } from 'react';
import { hookTexts, shots } from '../../data/site';
import { files, movies } from '../../media';
import { usePlayInView } from '../../hooks';
import type { Vars } from '../parts';

type CardProps = { className?: string; style?: CSSProperties };
const cls = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ');

export const Spark = () => (
  <svg className="mv-ic" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 3.93C12.75 8.24 15.02 10.71 20.07 12C15.02 13.29 12.75 15.76 12 20.07C11.25 15.76 8.98 13.29 3.93 12C8.98 10.71 11.25 8.24 12 3.93Z" />
  </svg>
);

/** the coloured label that says what a card is */
export const TypeLabel = ({ type, icon = true, children }: { type: string; icon?: boolean; children: ReactNode }) => (
  <span className={'mv-type mv-t-' + type}>
    {icon && <Spark />}
    {children}
  </span>
);

const Cover = ({ name }: { name: string }) => <img className="cv-cover" src={files[name]} alt="" draggable={false} />;

/** the four-beat bar under a video or a pattern */
const Breakdown = () => (
  <>
    <div className="mv-breakdown">
      {[1, 2, 3, 4].map(n => (
        <i key={n} style={{ flex: 1, '--b': `var(--beat-${n})` } as Vars} />
      ))}
    </div>
    <div className="mv-breakdown__cap">
      <b>Breakdown</b>
      <span>4 beats · 0:08</span>
    </div>
  </>
);

/** the finished video; its clip plays only while it is on screen */
export function VideoCard({ className, style }: CardProps) {
  const clip = useRef<HTMLVideoElement>(null);
  usePlayInView(clip);
  return (
    <div className={cls('mv-pattern mv-pattern--video', className)} style={style} data-mv-node="" data-n="video">
      <div className="mv-pattern__stack">
        <div className="mv-frame mv-pattern__cover">
          <video ref={clip} className="cv-cover" muted loop playsInline preload="none" poster={files.first} src={movies[0]} />
          <TypeLabel type="video">video</TypeLabel>
          <span className="mv-pill" style={{ right: 10, bottom: 74 }}>0:08</span>
        </div>
      </div>
      <div className="mv-card mv-pattern__sheet">
        <Breakdown />
        <h3 className="mv-card__title">{shots[0][1]}</h3>
        <p className="mv-card__meta">your video</p>
      </div>
      <i className="mv-plus" />
    </div>
  );
}

/** the original the video was made from */
export const PatternCard = ({ className, style }: CardProps) => (
  <div className={cls('mv-pattern', className)} style={style} data-mv-node="" data-n="pattern">
    <div className="mv-pattern__stack">
      <div className="mv-frame mv-pattern__cover">
        <Cover name="cover2" />
        <TypeLabel type="pattern" icon={false}>pattern</TypeLabel>
        <span className="mv-play">
          <svg className="mv-go-play" viewBox="0 0 24 24">
            <path d="M8 5.5v13l11-6.5z" />
          </svg>
        </span>
      </div>
    </div>
    <div className="mv-card mv-pattern__sheet">
      <Breakdown />
      <h3 className="mv-card__title">the original</h3>
      <p className="mv-card__meta">the format that already works</p>
    </div>
    <i className="mv-plus" />
  </div>
);

/** two hooks to pick from; the first is the one in use, and the wire leaves from it */
export const HooksCard = ({ className, style }: CardProps) => (
  <div className={cls('mv-card mv-list mv-t-hook', className)} style={style} data-mv-node="" data-n="hooks">
    <div className="mv-list__head">
      <TypeLabel type="hook">hooks</TypeLabel>
      <span className="mv-list__count">{hookTexts.length} to pick from</span>
    </div>
    {hookTexts.map((text, n) => (
      <div key={text} className={cls('mv-item', n === 0 && 'is-used')}>
        <p className="mv-onscreen">{text}</p>
        <i className="mv-item__port" />
      </div>
    ))}
  </div>
);

/** the script, beat by beat */
export const ScriptCard = ({ className, style }: CardProps) => (
  <div className={cls('mv-card mv-script mv-t-script', className)} style={style} data-view="columns" data-mv-node="" data-n="script">
    <div className="mv-script__head">
      <TypeLabel type="script">script</TypeLabel>
      <span className="mv-script__title">one duck. four shots.</span>
      <span className="mv-card__meta">4 beats · 0:08</span>
    </div>
    <div className="mv-segbar">
      {shots.map((_, n) => (
        <i key={n} className={n === 0 ? 'is-on' : undefined} style={{ flex: 1 }} />
      ))}
    </div>
    <div className="mv-beats">
      {shots.map(([, say], n) => (
        <div key={n} className={cls('mv-beat', n === 0 && 'is-on')}>
          <div className="mv-frame mv-beat__frame">
            <Cover name={'f' + n} />
          </div>
          <div className="mv-beat__head">
            <i>{n + 1}</i>
            <span>0:0{n * 2}</span>
          </div>
          <p className="mv-beat__say">{say}</p>
        </div>
      ))}
    </div>
    <i className="mv-plus" />
  </div>
);

/** the shot list: four frames side by side */
export const ShotsCard = ({ className, style }: CardProps) => (
  <div className={cls('mv-card mv-shots mv-t-shotlist', className)} style={style} data-mv-node="" data-n="shots">
    <div className="mv-shots__head">
      <TypeLabel type="shotlist">shot list</TypeLabel>
      <b>four shots</b>
      <span className="mv-card__meta">4 shots · 8s</span>
    </div>
    <div className="mv-shots__row">
      {shots.map(([name], n) => (
        <div key={n} className="mv-frame mv-shot">
          <Cover name={'f' + n} />
          <span className="mv-pill">0:0{n * 2}</span>
          <span>{name}</span>
        </div>
      ))}
    </div>
    <i className="mv-plus" />
  </div>
);
