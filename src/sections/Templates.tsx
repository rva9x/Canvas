/* "Pick a viral format" (#examples): the wall of example reels.
   The engine (src/engine/site.js) turns the wall into a carousel and writes the note under it. */
import { Chevron, Play } from '../components/icons';
import { Img } from '../components/parts';
import { reels } from '../data/site';

export default function Templates() {
  return (
    <section id="examples" aria-label="Viral video references">
      <div className="reelHeader">
        <div>
          <div className="eyebrow">video templates</div>
          <h2>Pick a viral format.</h2>
        </div>
        <div>
          <p>Choose a video you like. 2mv adapts its opening, pacing and ending to tell your product’s story.</p>
          <div className="browse">
            <button aria-label="Previous example">
              <Chevron />
            </button>
            <button aria-label="Next example">
              <Chevron />
            </button>
          </div>
        </div>
      </div>
      <div className="reelWall" role="region" aria-roledescription="carousel" aria-label="Video examples" tabIndex={0}>
        {reels.map(([id, label], j) => (
          <button key={id} className="reel" data-reel={j} aria-label={label}>
            <Img name={'cover' + id} className="cover" />
            <span className="category">{label}</span>
            <span className="reelPlay">
              <Play />
            </span>
          </button>
        ))}
        {/* the four corners of the frame around the chosen reel */}
        <div className="reticle">
          <i />
          <i />
          <i />
          <i />
        </div>
      </div>
      <p className="observation" aria-live="polite" />
    </section>
  );
}
