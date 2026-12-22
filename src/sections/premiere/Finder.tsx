/* The finder: the finished film looping inside a camera frame, silent until "sound on". A press opens it
   large. .running is the line along the bottom that shows how far the film has played. */
import { Play } from '../../components/icons';
import { files } from '../../media';
import { film } from './film';

export default function Finder() {
  return (
    <button className="finder" data-play="" aria-label="Watch the finished 2mv video">
      <video className="rush" playsInline preload="auto" muted loop poster={files.f0} src={film} />
      {/* the four corners of the frame, clockwise from top left, and the red dot */}
      <span className="brackets">
        <i />
        <i />
        <i />
        <i />
        <b>REC</b>
      </span>
      <span className="openFilm">
        <Play />
      </span>
      <span className="running" />
    </button>
  );
}
