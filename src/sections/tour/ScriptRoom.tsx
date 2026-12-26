/* The script room, third on the tour: the scriptwriter and the fact checker beside the sheet the script
   is written on. The engine types the lines into the empty cues. */
import { Arrow, LineIcon, PauseGlyph, Replay } from '../../components/icons';
import { Img } from '../../components/parts';
import { penIcon, scriptCues } from '../../data/site';
import { initialFinish } from './finish';
import Room, { Workers, type Figure } from './Room';
import Storyboard from './Storyboard';

/* The scriptwriter on the left, the fact checker on the right */
const CAST: Figure[] = [[5, 2, 15.6, 16.5], [6, 1, 84.2, 15.7]];

/** The sheet: the crossed-out first take and the lines, the still each line belongs to, and the bar that replays or pauses the writing. */
function ScriptSheet() {
  return (
    <div className="writingDesk">
      <div className="optic draft">
        <div className="draftText">
          <div className="draftHead">
            <LineIcon path={penIcon} />
            <b>Script</b>
            <span className="draftStatus">First draft</span>
          </div>
          <button className="firstTake" aria-haspopup="dialog" aria-label="Read the script review">
            <span>Here’s a rubber duck.</span>
            <Arrow />
          </button>
          {scriptCues.map(({ time, hint }, i) => (
            <button key={time} className="scriptCue" aria-label={time + ' · ' + hint} data-line={i}>
              <time>{time}</time>
              <span data-hint={hint} />
            </button>
          ))}
        </div>
        <div className="scriptPreview">
          <Img name={scriptCues[0].frame} />
          {import.meta.env.DEV && initialFinish === 'canyon' && <Storyboard />}
          <div className="previewTime">{scriptCues[0].time}</div>
          {/* one tick for each line */}
          <div className="cueTicks">
            {scriptCues.map(({ time }) => (
              <i key={time} />
            ))}
          </div>
        </div>
        <div className="draftBar">
          <button className="holdPen" aria-label="Pause writing">
            <PauseGlyph />
          </button>
          <button className="reWrite" aria-label="Replay script writing" title="Replay script writing">
            <Replay />
          </button>
          <span className="scriptProgress">
            <i />
          </span>
          <span className="cueCount">{'1 / ' + scriptCues.length}</span>
        </div>
      </div>
    </div>
  );
}

export default function ScriptRoom({ order }: { order: number }) {
  return (
    <Room order={order} art={3}>
      <Workers cast={CAST} />
      <ScriptSheet />
    </Room>
  );
}
