/* The real canvas, playing by itself, under "your video is ready to post".
   The frame shows a still at once; the canvas (public/canvas/canvas-embed.html) is loaded when the frame comes near
   the view and comes in over the still when it says it is up. Under 960 px wide, or with reduced motion, the still stays.
   Once the canvas says a visitor may touch it ('touch'), the pointer is let into the frame; what it reaches there is the canvas's to say. */
import { useEffect, useRef, useState } from 'react';
import { liveCanvas as live } from '../data/site';
import { canvasEmbed, poster } from '../media';
import { useNear } from '../hooks';

export default function LiveCanvas() {
  const frame = useRef<HTMLDivElement>(null), canvas = useRef<HTMLIFrameElement>(null);
  const [plays, setPlays] = useState(false);      /* wide enough, and motion is welcome */
  const [failed, setFailed] = useState(false);    /* the canvas could not get its pictures: back to the still */
  const [up, setUp] = useState(false);            /* the canvas says it is drawn */
  const [touch, setTouch] = useState(false);      /* the canvas says a visitor may put a hand in */
  const near = useNear(frame);

  useEffect(() => setPlays(matchMedia('(min-width:960px)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches), []);
  useEffect(() => {
    const hear = (e: MessageEvent) => {
      const d = e.data;
      if (!d || !d.twomvEmbed || !canvas.current || canvas.current.contentWindow !== e.source) return;
      if (d.twomvEmbed === 'on') setUp(true);
      else if (d.twomvEmbed === 'touch') setTouch(!!d.on);
      else if (d.kind === 'picture') { setUp(false); setFailed(true); }
    };
    addEventListener('message', hear);
    return () => removeEventListener('message', hear);
  }, []);

  return (
    <section id="live" className="mvLive" aria-label="The canvas, playing by itself">
      <div className="mvBeat">
        <div className="reelHeader">
          <div>
            <div className="eyebrow">{live.eyebrow}</div>
            <h2>{live.title}</h2>
          </div>
          <div>
            <p>{live.line}</p>
          </div>
        </div>
        <div ref={frame} className={'mvFrame' + (up ? ' on' : '') + (up && touch ? ' touch' : '')} data-scene={live.scene} data-title={live.frameTitle}>
          <picture>
            <source media="(max-width:959px)" srcSet={poster(live.narrow)} />
            <img src={poster(live.still)} data-still={poster(live.still)} alt={live.alt} loading="lazy" />
          </picture>
          {plays && near && !failed && (
            <iframe ref={canvas} title={live.frameTitle} tabIndex={-1} sandbox="allow-scripts allow-same-origin" src={canvasEmbed + 'canvas-embed.html#' + live.scene} />
          )}
        </div>
      </div>
    </section>
  );
}
