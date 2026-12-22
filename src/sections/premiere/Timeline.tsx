/* The shot list on the board: the film's title and length, one row per shot, and the bar that plays and scrubs it. */
import { Play } from '../../components/icons';
import { Img } from '../../components/parts';
import { shots } from '../../data/site';
import { title } from './film';

export default function Timeline() {
  return (
    <div className="timeline">
      <div className="editHead">
        <b>{title + '.'}</b>
        <small>00:08</small>
      </div>
      {/* a shot every two seconds; a press jumps the film to it */}
      {shots.map(([label, line], i) => (
        <button key={i} className="moment" data-cue={i} aria-label={'Jump to ' + label}>
          <Img name={'f' + i} />
          <span>
            <b>{label}</b>
            <span>{line}</span>
          </span>
          <time>{'0:0' + 2 * i}</time>
        </button>
      ))}
      <div className="trackLine">
        <button className="inlinePlay" aria-label="Pause preview">
          <Play />
        </button>
        <input type="range" min="0" max="8" step="0.01" defaultValue="0" aria-label="Scrub the video" />
        <button className="listen" aria-pressed="false" aria-label="Toggle preview sound">sound on</button>
      </div>
    </div>
  );
}
