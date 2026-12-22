/* "one video, many uses.": post it, boost it, brief with it.
   From 1101 px up it is drawn on the canvas: the finished video in the middle, and what each use adds wired to it
   (public/styles/canvas.css shows this and hides the plain list); below that it is the plain list. */
import { useRef, useState } from 'react';
import { HooksCard, ShotsCard, Spark, TypeLabel, VideoCard } from '../components/canvas/cards';
import { boxIn, portOf, WIRE_COLOR, Wires, type Wire } from '../components/canvas/wires';
import type { Vars } from '../components/parts';
import { shots, uses } from '../data/site';
import { choose, useBoard, useCycle } from '../hooks';

/** a card placed on the 1512 × 861 drawing, at its own scale */
const At = ({ x, y, s, children }: { x: number; y: number; s: number; children: React.ReactNode }) => (
  <div className="cv-at" style={{ left: x, top: y, '--s': s } as Vars}>{children}</div>
);

/** a caption with its three platforms: what "post it." adds */
const Caption = () => (
  <div className="mv-card mv-t-caption" data-n="caption">
    <div className="mv-card__in">
      <TypeLabel type="caption">caption</TypeLabel>
      <h3 className="mv-card__title">{shots[0][1]}</h3>
      <p className="mv-card__body">{shots.slice(1).map(shot => shot[1]).join(' ')}</p>
    </div>
    <div className="mv-card__foot">
      <span className="mv-hash">TikTok</span>
      <span className="mv-hash">Instagram Reels</span>
      <span className="mv-hash">YouTube Shorts</span>
    </div>
  </div>
);

/** what "boost it." adds. The canvas has no ad card: a node with the system button stands in for one. */
const Ad = () => (
  <div className="mv-node" data-n="ad">
    <div className="mv-node__title">sponsored</div>
    <p className="mv-sentence">{shots[0][1]}</p>
    <button type="button" className="mv-button" tabIndex={-1}>
      <b>Shop now</b>
      <i>
        <svg viewBox="0 0 24 24">
          <path d="M12 19V5M6 11l6-6 6 6" />
        </svg>
      </i>
    </button>
  </div>
);

function OnCanvas() {
  const root = useRef<HTMLDivElement>(null), drawing = useRef<HTMLDivElement>(null);
  const [at, set] = useCycle(root, uses.length, 3200);
  const [wires, setWires] = useState<Wire[]>([]);
  /* wires from the video to the cards of the use that is showing */
  const place = () => {
    const el = root.current, px = drawing.current, film = el?.querySelector('.mv-pattern--video');
    if (!el || !px || !film) return;
    const from = portOf(film, px);
    setWires([...el.querySelectorAll<HTMLElement>('.cvS' + at + ' [data-n]')].map(card => {
      const to = boxIn(card, px);
      return { x1: from.x, y1: from.y, x2: to.x - 1, y2: to.y + to.h / 2, color: WIRE_COLOR[card.dataset.n!] || '#ececef' };
    }));
  };
  useBoard(root, place, at);
  return (
    <div ref={root} className="cvs">
      <div ref={drawing} className="cvPx">
        <div className="cvU" data-s={at}>
          <div className="cv-board" />
          <div className="cvLeft">
            <h2 className="cvT">one video, many uses.</h2>
            <div className="cvWords">
              {uses.map(([verb, line], n) => (
                <button key={verb} type="button" className={n === at ? 'cvWord cvAt' : 'cvWord'} aria-pressed={n === at} {...choose(set, n)}>
                  <b>{verb}</b>
                  <span>{line}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="cv mv" data-theme="dark" aria-hidden="true">
            <At x={695} y={219} s={1.45}><VideoCard /></At>
            <div className="cvSide cvS0">
              <At x={1125} y={338} s={1.2}><Caption /></At>
            </div>
            <div className="cvSide cvS1">
              <At x={1125} y={350} s={1.2}><Ad /></At>
            </div>
            <div className="cvSide cvS2 cv-end-card">
              <At x={1125} y={224} s={1}><HooksCard /></At>
              <At x={1125} y={400} s={1}>
                <span className="mv-tag mv-t-script" data-n="script">
                  <Spark />
                  script
                </span>
              </At>
              <At x={1125} y={468} s={0.74}><ShotsCard /></At>
            </div>
            <svg className="cv-wires" viewBox="0 0 1512 861">
              <Wires wires={wires} />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Uses() {
  return (
    <section id="uses" className="mvSec mvUses cvOn" aria-labelledby="usesTitle">
      <h2 id="usesTitle">one video, many uses.</h2>
      <dl>
        {uses.map(([verb, line]) => (
          <div key={verb}>
            <dt>{verb}</dt>
            <dd>{line}</dd>
          </div>
        ))}
      </dl>
      <OnCanvas />
    </section>
  );
}
