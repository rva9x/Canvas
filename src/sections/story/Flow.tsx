/* Screen 5 of the new story: the canvas itself (public/canvas/canvas-embed.html) at work, instead of a drawing of it.
   Two scenes one after the other: the references and assets on the board are drawn round and become one group with
   its plan card, the plan is sent and talked through until the script is there; then the script becomes a shot list.
   The line under the frame says where it is: the canvas keeps a log of what it has done (window.__EMBED.log), and
   this reads along. Under 960 px, or with reduced motion, a still stands in.
   A visitor can put a hand in: once the canvas says so ('touch'), the pointer is let into the frame, where it reaches
   the group of references and assets and the crew's questions (the canvas decides what; see the fence at its top).
   While the visitor is at it the canvas waits (window.__EMBED.hot), and so does the change of scene here. */
import { useEffect, useRef, useState } from 'react';
import { Arrow } from '../../components/icons';
import { useNear } from '../../hooks';
import { canvasEmbed, M } from '../../media';

const STEPS = ['References & assets', 'Plan a video', 'Crew meeting', 'Script', 'Shot list'];
/* what the canvas notes down, and the step it means */
const NOTES: Record<string, number> = { materials: 0, 'plan card': 1, meeting: 2, 'step back': 3, board: 3, 'shot list': 4 };
type Scene = 'meeting' | 'board';
/* the last note of a scene, and how long its end is left standing (the canvas would start over a little later) */
const END: Record<Scene, [note: string, ms: number, next: Scene]> = { meeting: ['written', 2200, 'board'], board: ['all', 1800, 'meeting'] };
type Embed = Window & { __EMBED?: { log?: string[]; hot?: () => boolean } };

export default function Flow() {
  const frame = useRef<HTMLDivElement>(null), canvas = useRef<HTMLIFrameElement>(null);
  const near = useNear(frame, '500px 0px');
  const [plays, setPlays] = useState(false), [up, setUp] = useState(false), [failed, setFailed] = useState(false), [touch, setTouch] = useState(false);
  const [scene, setScene] = useState<Scene>('meeting'), [step, setStep] = useState(0);

  useEffect(() => setPlays(matchMedia('(min-width:960px)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches), []);

  /* the canvas wears the page's theme, also when that is switched while it runs */
  const dress = () => {
    const doc = canvas.current?.contentDocument?.documentElement;
    if (doc) doc.dataset.theme = doc.dataset.cards = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
  };
  useEffect(() => {
    const see = new MutationObserver(dress);
    see.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => see.disconnect();
  }, []);

  useEffect(() => {
    const hear = (e: MessageEvent) => {
      if (!e.data?.twomvEmbed || canvas.current?.contentWindow !== e.source) return;
      if (e.data.twomvEmbed === 'on') { dress(); setUp(true); }
      else if (e.data.twomvEmbed === 'touch') setTouch(!!e.data.on);
      else if (e.data.kind === 'picture') { setUp(false); setFailed(true); }
    };
    addEventListener('message', hear);
    return () => removeEventListener('message', hear);
  }, []);

  useEffect(() => {
    if (!plays || !near || failed) return;
    const [last, wait, next] = END[scene];
    let leaving = 0;
    const embed = () => (canvas.current?.contentWindow as Embed | null)?.__EMBED;
    /* the scene has ended: on to the next, unless the visitor still has a hand in it */
    const leave = () => {
      if (embed()?.hot?.()) { leaving = window.setTimeout(leave, 300); return; }
      setUp(false); setTouch(false); leaving = window.setTimeout(() => setScene(next), 480);
    };
    const id = setInterval(() => {
      const log = embed()?.log ?? [], notes = log.map(l => l.replace(/^[\d.]+ /, ''));
      const now = notes.reduce((k, n) => NOTES[n] ?? k, -1);
      if (now >= 0) setStep(now);
      if (!leaving && notes.includes(last)) leaving = window.setTimeout(leave, wait);
    }, 250);
    return () => { clearInterval(id); clearTimeout(leaving); };
  }, [scene, plays, near, failed]);

  const live = plays && near && !failed;
  return (
    <section className="stFlow mvLive" aria-label="The canvas at work">
      <div className="mvBeat">
        <div className="reelHeader">
          <div>
            <div className="eyebrow">2mv canvas · live</div>
            <h2>Your video, shot by shot.</h2>
          </div>
          <div>
            <p>References in. The crew does the rest, right in front of you.</p>
          </div>
        </div>
        <div ref={frame} className={'mvFrame' + (up ? ' on' : '') + (up && touch ? ' touch' : '')} data-scene={scene}>
          {plays && !failed
            ? near && <iframe key={scene} ref={canvas} title="The 2mv canvas at work: from references and assets to a script and a shot list" tabIndex={-1} sandbox="allow-scripts allow-same-origin" src={canvasEmbed + 'canvas-embed.html#' + scene} onLoad={dress} />
            : ['light', 'dark'].map(k => <img key={k} className={k} src={M + 'flow-' + k + '.webp'} alt="The 2mv canvas: four reference videos and three assets in one group, wired to a card that plans a video from them." loading="lazy" />)}
        </div>
        <div className="stFoot">
          <ol className={live ? 'flSteps' : 'flSteps flAll'}>
            {STEPS.map((s, i) => <li key={s} className={!live || i < step ? 'done' : i === step ? 'now' : ''} aria-current={live && i === step ? 'step' : undefined}>{s}</li>)}
          </ol>
          <button className="go" data-start="">try canvas<i><Arrow /></i></button>
        </div>
      </div>
    </section>
  );
}
