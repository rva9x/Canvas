/* The script room, third on the tour: the scriptwriter and the fact checker beside the sheet the script
   is written on. The engine types the lines into the empty cues, one for every two seconds of film. */
import { Arrow, LineIcon, PauseGlyph, Replay } from '../../components/icons';
import { Img } from '../../components/parts';
import { penIcon } from '../../data/site';
import Room, { Workers, type Figure } from './Room';

/* The scriptwriter on the left, the fact checker on the right */
const CAST: Figure[] = [[5, 2, 15.6, 16.5], [6, 1, 84.2, 15.7]];

/* What each line of the script is for; shown in its place until the line is written */
const CUE_HINTS: string[] = ['Find the hook', 'Set the pace', 'Build curiosity', 'Land the reveal'];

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
          <button className="firstTake" aria-label="Read the script review">
            <span>Here’s a rubber duck.</span>
            <Arrow />
          </button>
          {CUE_HINTS.map((hint, i) => (
            <button key={i} className="scriptCue" aria-label={'Read line ' + (i + 1)} data-line={i}>
              <time>{'0' + i * 2 + 's'}</time>
              <span data-hint={hint} />
            </button>
          ))}
        </div>
        <div className="scriptPreview">
          <Img name="rough2" />
          <div className="previewTime">00s</div>
          {/* one tick for each line */}
          <div className="cueTicks">
            {CUE_HINTS.map((_, i) => (
              <i key={i} />
            ))}
          </div>
        </div>
        <div className="draftBar">
          <button className="reWrite" aria-label="Replay script writing" title="Replay script writing">
            <Replay />
          </button>
          <button className="holdPen" aria-label="Pause writing">
            <PauseGlyph />
          </button>
          <span className="scriptProgress">
            <i />
          </span>
          <span className="cueCount">{'1 / ' + CUE_HINTS.length}</span>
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
