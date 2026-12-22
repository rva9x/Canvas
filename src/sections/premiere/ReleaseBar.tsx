/* The buttons under "Your video is ready to post": pause, sound, open the film large, download it. */
import { Download, Play } from '../../components/icons';
import { film, saveAs } from './film';

export default function ReleaseBar() {
  return (
    <div className="releasebar">
      <button className="pauseShow" aria-label="Pause film">Ⅱ</button>
      <button className="sound">sound on</button>
      <button data-play="" className="expand">
        <Play />
        open video
      </button>
      <a className="saveCut" href={film} download={saveAs}>
        <Download />
        download
      </a>
    </div>
  );
}
