/* Screen 5 of the new story: the canvas at work. In five seconds the references and assets become a plan, the crew talks it
   through, and it comes back as a script, a shot list and the finished film (FlowFive.tsx, drawn on the page).
   The line under the frame says where it is. Its steps are buttons: pressed, at any time, the canvas goes to that step, stands
   there for a while and plays on (Yiru, 2026-12-27: "可以随时选择切换step").
   Under 960 px, or with reduced motion, its last picture stands still.
   (Until 2026-12-29 the real canvas, public/canvas/canvas-embed.html, played here; Yiru: "记得清理掉之前的部分". LiveCanvas.tsx,
   in the other versions of the page, still shows it.) */
import { useEffect, useRef, useState } from 'react';
import { Arrow } from '../../components/icons';
import FinalCut from './FinalCut';
import FlowFive from './FlowFive';
import { onTravel, travelling } from './travel';

const STEPS = ['References & assets', 'Plan a video', 'Crew meeting', 'Script', 'Shot list'];

export default function Flow() {
  const frame = useRef<HTMLDivElement>(null);
  const [plays] = useState(() => matchMedia('(min-width:960px)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [step, setStep] = useState(0);
  /* the step that was pressed last (another object every time, so that the same one can be pressed again) */
  const [jump, setJump] = useState<{ to: number } | null>(null);
  /* it is put together while the page stands some screens before it: on the way here every frame is needed */
  const [near, setNear] = useState(false);
  useEffect(() => {
    let close = false;
    const look = () => { if (close && !travelling()) setNear(true); };
    const io = new IntersectionObserver(es => { close ||= es.some(e => e.isIntersecting); look(); }, { rootMargin: '250% 0px' }), off = onTravel(look);
    io.observe(frame.current!);
    return () => { io.disconnect(); off(); };
  }, []);
  const live = plays && near;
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
        {/* the frame, and over its right part the finished cut from the edit room, which lands there (FinalCut.tsx) */}
        <div className="flStage">
          <div ref={frame} className="mvFrame">{near && <FlowFive still={!plays} jump={jump} frame={frame} onStep={setStep} />}</div>
          <FinalCut />
        </div>
        <div className="stFoot">
          <ol className={live ? 'flSteps' : 'flSteps flAll'}>
            {STEPS.map((s, i) => (
              <li key={s} className={!live || i < step ? 'done' : i === step ? 'now' : ''} aria-current={live && i === step ? 'step' : undefined}>
                {live ? <button type="button" onClick={() => { setStep(i); setJump({ to: i }); }}>{s}</button> : s}
              </li>
            ))}
          </ol>
          <button className="go" data-start="">try canvas<i><Arrow /></i></button>
        </div>
      </div>
    </section>
  );
}
