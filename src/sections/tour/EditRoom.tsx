/* The edit room, last on the tour: the reviewer and the brain at the screen where the cut plays,
   with a strip of stills under it to scrub through the first three shots. */
import { PauseGlyph } from '../../components/icons';
import { Img } from '../../components/parts';
import { M } from '../../media';
import { initialFinish } from './finish';
import './paperclip-cut.css';
import Room, { Workers, type Figure } from './Room';

/* The reviewer on the left, the brain on the right */
const CAST: Figure[] = [[3, 2, 18, 16.5], [0, 1, 81, 14]];

/* The strip shows the first three shots. Six stills are kept of each (rough0 … rough17); it shows every other one. */
const SHOTS: number[] = [0, 1, 2];
const STILLS: number[] = [0, 2, 4];

/* The tick in a circle over the file name once the cut is saved */
const Saved = () => (
  <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <circle cx="18" cy="18" r="16" />
    <path d="m11 18 5 5 9-10" />
  </svg>
);

/** Pause, the clock, and the strip with its slider. The {' '} keep the spaces the page has between these parts. */
function EditTrack() {
  return (
    <div className="editControls">
      {' '}
      <button className="editToggle" aria-label="Pause preview">
        <PauseGlyph />
      </button>
      <time>00:00.0</time>{' '}
      <div className="strip">
        {SHOTS.map(i => (
          <div key={i}>
            {STILLS.map(k => (
              <Img key={k} name={'rough' + (6 * i + k)} />
            ))}
          </div>
        ))}{' '}
        <input type="range" min="0" max="5.79" step="0.01" defaultValue="0" aria-label="Scrub the first three shots" />
        <b />
      </div>
    </div>
  );
}

export default function EditRoom({ order }: { order: number }) {
  return (
    <Room order={order} art={2}>
      <Workers cast={CAST} />
      <div className="display">
        <Img name="rough0" className="monitor" />
        {import.meta.env.DEV && initialFinish === 'canyon' && (
          <span className="stYours film">
            <video className="paperclipCut" muted playsInline loop preload="none"
              aria-label="Paper clips slide into place to form a daisy. A yellow pushpin lands at its center."
              poster={M + 'paperclip-bloom-poster.webp'} src={M + 'paperclip-bloom.mp4'} />
          </span>
        )}
        <div className="savedCut">
          <Saved />
          vacation.mp4
        </div>
        <EditTrack />
      </div>
    </Room>
  );
}
