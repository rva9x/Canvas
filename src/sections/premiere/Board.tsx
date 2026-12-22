/* The canvas board under the premiere: "your video, shot by shot." — the table, the film and the shot list
   side by side. .miniTable and .takeTarget are empty: the table and the film travel down from the first
   view and land on them; two wires join the three. */
import { BoardWires } from '../../components/canvas/table';
import { Action } from '../../components/parts';
import Timeline from './Timeline';

/** Two arrows going round: swap one hook for the other. Drawn only here. */
const Swap = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3.3 11a8.6 8.6 0 0 1 14.8-5l2.7 3M21 3.5V9h-5.5m5.2 4a8.6 8.6 0 0 1-14.8 5l-2.7-3M3 20.5V15h5.5" />
  </svg>
);

export default function Board() {
  return (
    <section aria-label="2mv canvas" className="pad board">
      <div className="intro">
        <div className="kicker">2mv canvas</div>
        <h2>your video, shot by shot.</h2>
        <p className="postSignal" />
      </div>
      <div className="plane">
        <div className="graph">
          <div className="miniTable" />
          <div className="takeTarget" />
          <Timeline />
          <BoardWires />
        </div>
      </div>
      <div className="deskCTA">
        <button className="flipHook" title="Change just the first two seconds">
          <Swap />
          <span>test a new hook</span>
        </button>
        <Action />
      </div>
    </section>
  );
}
