/* The first view of the premiere: what went in and what came out, the heading, the release bar.
   .seating and .projection are empty: they mark where the table and the film stand in this view. */
import { Arrow } from '../../components/icons';
import ReleaseBar from './ReleaseBar';

export default function Live() {
  return (
    <div className="live">
      <div className="filmBrief">
        <span>product photo</span>
        <span>→</span>
        <span>8s vertical video</span>
      </div>
      <h2>Your video is ready to post.</h2>
      <div className="duet">
        <div className="seating" />
        <div className="projection" />
      </div>
      <ReleaseBar />
      <p className="postLine">Download your video from 2mv and post it on TikTok, Reels or Shorts.</p>
      <a className="toCanvas" href="#canvas">
        see it in canvas <Arrow />
      </a>
    </div>
  );
}
