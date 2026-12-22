/* Use cases: "Built for anyone who needs content that performs."
   From 1101 px up it is drawn on the canvas: six names on the left, and on the board the cards that audience gets
   (public/styles/canvas.css shows this and hides the folder); below that it is the folder with six tabs, which the
   scroll engine fills in (src/engine/site.js, showCase). */
import { useLayoutEffect, useRef, useState } from 'react';
import { HooksCard, PatternCard, ScriptCard, ShotsCard, VideoCard } from '../components/canvas/cards';
import { boxIn, portOf, WIRE_COLOR, Wires, type Wire } from '../components/canvas/wires';
import type { Vars } from '../components/parts';
import { audiences, canvasAudiences, folders, type CanvasCard } from '../data/site';
import { choose, useBoard, useCycle } from '../hooks';

/** the folder with six tabs; the engine writes the chosen audience's words into the empty elements */
const Folder = () => (
  <div id="results" className="portfolioFiles">
    <h2 className="casesTitle">Built for anyone who needs content that performs.</h2>
    <div className="caseTabs" role="group" aria-label="Choose your team">
      {audiences.map(([label], i) => (
        <button key={label} data-audience={i} style={{ '--stock': folders[i][0] } as Vars} aria-pressed={i === 0}>{label}</button>
      ))}
    </div>
    <div className="folderPaper">
      <div className="caseCopy" aria-live="polite">
        <small hidden className="caseKinds">DTC brands · Apps · SaaS · Physical products</small>
        <h3 />
        <p>
          <b>Pain</b> <span className="casePain" />
        </p>
        <p>
          <b>With 2mv</b> <span className="caseSolution" />
        </p>
        <button className="hire caseAction" />
      </div>
      <div className="fileArt">
        <div className="takePaper" />
        <button className="fileClip" aria-label="Open film" />
        <div className="seal" aria-hidden="true" />
      </div>
    </div>
  </div>
);

/** the cards in the order they stand on the board */
const CHAIN: [CanvasCard, typeof PatternCard][] = [['pattern', PatternCard], ['hooks', HooksCard], ['script', ScriptCard], ['shots', ShotsCard], ['video', VideoCard]];
/** the part of the 1512 × 861 drawing the cards may use: the board is its right part only (public/styles/canvas-side.css) */
const AREA = { x: 676, y: 90, w: 756, h: 680 };

function OnCanvas() {
  const root = useRef<HTMLDivElement>(null), chain = useRef<HTMLDivElement>(null), settled = useRef(false);
  const [at, set] = useCycle(root, canvasAudiences.length, 3400);
  const [wires, setWires] = useState<Wire[]>([]);
  const shown = canvasAudiences[at][1];
  const last = CHAIN.map(([name]) => name).filter(name => shown.includes(name)).pop();
  /* the chain is scaled to fill its part of the board, then wired card to card */
  const place = () => {
    const el = chain.current;
    if (!el) return;
    el.style.transform = 'none';
    const w = el.offsetWidth, h = el.offsetHeight;
    if (!w) return;
    const s = Math.min(AREA.w / w, AREA.h / h, 1.4);
    el.style.transform = 'translate(' + (AREA.x + (AREA.w - w * s) / 2) + 'px,' + (AREA.y + (AREA.h - h * s) / 2) + 'px) scale(' + s + ')';
    const cards = [...el.querySelectorAll<HTMLElement>(':scope > [data-n]')].filter(card => card.offsetParent !== null);
    setWires(cards.slice(1).map((card, i) => {
      const from = portOf(cards[i], el), to = boxIn(card, el);
      return { x1: from.x, y1: from.y, x2: to.x - 1, y2: to.y + to.h * (card.classList.contains('mv-pattern') ? 0.72 : 0.5), color: WIRE_COLOR[card.dataset.n!] };
    }));
  };
  useBoard(root, place, at);
  /* the cards roll in when the audience changes */
  useLayoutEffect(() => {
    if (!settled.current) { settled.current = true; return; }
    const el = chain.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    el.classList.remove('cvRoll');
    void el.offsetWidth;
    el.classList.add('cvRoll');
  }, [at]);
  return (
    <div ref={root} className="cvs">
      <div className="cvPx">
        <div className="cvC">
          <div className="cv-board" />
          <div className="cvLeft">
            <h2 className="cvT">built for anyone who needs content that performs.</h2>
            <div className="cvNames" role="group" aria-label="Choose your team">
              {canvasAudiences.map(([name], n) => (
                <button key={name} type="button" className={n === at ? 'cvNm cvAt' : 'cvNm'} aria-pressed={n === at} {...choose(set, n)}>
                  <b>{name}</b>
                  <span>{audiences[n][1].toLowerCase()}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="cv mv" data-theme="dark" aria-hidden="true">
            <div ref={chain} className="cv-chain">
              {CHAIN.map(([name, Card]) => (
                <Card key={name} className={name === last ? 'cv-last' : undefined} style={shown.includes(name) ? undefined : { display: 'none' }} />
              ))}
              <svg className="cv-w">
                <Wires wires={wires} />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Cases() {
  return (
    <section id="cases" className="cvOn" aria-label="Use cases">
      <Folder />
      <OnCanvas />
    </section>
  );
}
