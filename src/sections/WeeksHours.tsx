/* "what a top social media team does in weeks, 2mv does in hours.": the sentence is the picture.
   "weeks" is set across the whole column and stretches out once when the screen comes into view; "hours" is tight,
   with six of the team after it. With reduced motion it is simply there. */
import { useEffect, useRef, useState } from 'react';
import { hoursCrew } from '../data/site';
import { crew } from '../media';
import { useNear } from '../hooks';

export default function WeeksHours() {
  const screen = useRef<HTMLElement>(null);
  const [moves, setMoves] = useState(false);
  const seen = useNear(screen, '0px', 0.4);
  useEffect(() => setMoves(!matchMedia('(prefers-reduced-motion: reduce)').matches), []);
  return (
    <section ref={screen} id="edge" className={'mvSec mvWeeks' + (moves ? ' ready' : '') + (moves && seen ? ' play' : '')} aria-labelledby="edgeTitle">
      <h2 id="edgeTitle" aria-label="what a top social media team does in weeks, 2mv does in hours.">
        <span className="l" aria-hidden="true">what a top social media team does in</span>
        <span className="w weeks" aria-hidden="true">
          {[...'weeks'].map((letter, n) => (
            <i key={n}>{letter}</i>
          ))}
        </span>
        <span className="l us" aria-hidden="true">2mv does in</span>
        <span className="row" aria-hidden="true">
          <span className="w hours">hours</span>
          <span className="crew">
            {hoursCrew.map(name => (
              <img key={name} src={crew(name)} alt="" />
            ))}
          </span>
        </span>
      </h2>
    </section>
  );
}
