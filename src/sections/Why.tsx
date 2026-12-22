/* "built to go viral, not just to look good.": three points, and the original beside the video made from it. */
import { useRef } from 'react';
import { whyPoints } from '../data/site';
import { files, movies } from '../media';
import { useNear, usePlayInView } from '../hooks';

export default function Why() {
  const pair = useRef<HTMLDivElement>(null);
  const near = useNear(pair);          /* the original is fetched a screen before it is needed */
  usePlayInView(pair, near);           /* both play only while they are in view */
  return (
    <section id="why" className="mvSec" aria-labelledby="whyTitle">
      <div className="mvWhy">
        <div>
          <h2 id="whyTitle">
            built to go viral, <span>not just to look good.</span>
          </h2>
          <ul className="mvPoints">
            {whyPoints.map(([point, line]) => (
              <li key={point}>
                <b>{point}</b>
                {line}
              </li>
            ))}
          </ul>
        </div>
        <div ref={pair} className="mvPair" role="group" aria-label="The original video beside the video made from it">
          <figure>
            <video muted loop playsInline preload="none" poster={files.cover2} src={near ? files.clip2 : undefined} aria-label="The original: a face fills the frame, then the camera pulls back to a whole city" />
            <figcaption>the original</figcaption>
          </figure>
          <svg className="to" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 12h16m-6-6 6 6-6 6" />
          </svg>
          <figure>
            <video muted loop playsInline preload="none" poster={files.first} src={movies[0]} aria-label="The video made from it: a rubber duck in a tub that looks like a private pool" />
            <figcaption>your video</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
