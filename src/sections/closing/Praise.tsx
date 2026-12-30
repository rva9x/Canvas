/* Reviews (#testimonials): two continuously scrolling columns with a shared pause control. */
import { useEffect, useRef } from 'react';
import { Arrow, PauseGlyph } from '../../components/icons';
import { highlights, type Review } from '../../data/site';

function ReviewCard({ review: [name, role, lead, result, tail] }: { review: Review }) {
  return (
    <article>
      <p>{lead}<strong>{result}</strong>{tail}</p>
      <div>
        <b aria-hidden="true">{name[0]}</b>
        <span>
          {name}
          <small>{role}</small>
        </span>
      </div>
    </article>
  );
}

export default function Praise() {
  const box = useRef<HTMLDivElement>(null);
  /* The columns rest while they are out of sight (data-away), and under a pointer that has really moved (data-held):
     browsers also report a move when the page slides under a resting pointer. Both are written on the element itself; the
     section is not drawn again, since the scroll engine has changed the pause button inside it. */
  useEffect(() => {
    const el = box.current!;
    let x: number | undefined, y = 0;
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      if (x !== undefined && (e.screenX !== x || e.screenY !== y)) el.toggleAttribute('data-held', true);
      x = e.screenX;
      y = e.screenY;
    };
    const leave = () => { x = undefined; el.toggleAttribute('data-held', false); };
    const sight = new IntersectionObserver(([entry]) => { el.toggleAttribute('data-away', !entry.isIntersecting); }, { rootMargin: '20% 0px' });
    sight.observe(el);
    el.addEventListener('pointermove', move, { passive: true });
    el.addEventListener('pointerleave', leave);
    return () => { sight.disconnect(); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); };
  }, []);
  return (
    <section id="testimonials" className="endWidth" aria-labelledby="reviewsTitle">
      <div className="praiseIntro">
        <h2 id="reviewsTitle">Why creators choose 2mv</h2>
        <p>Trusted by <strong>170+</strong> brands and creators.</p>
        <div className="reviewControls">
          <a href="https://www.2mv.ai/#testimonials" target="_blank" rel="noopener noreferrer">
            Review highlights <Arrow />
          </a>
          <button className="pausePraise" aria-label="Pause reviews">
            <PauseGlyph />
          </button>
        </div>
      </div>
      <div ref={box} className="reviewWindow" role="group" aria-label="Creator reviews">
        <div className="reviewColumns">
          {highlights.map((list, row) => (
            <div key={row} className="reviewRun">
              {/* On narrow screens the two original lists run together, followed by both copies. */}
              {[0, 1].map((copy) => (
                <div key={copy} className="reviewSet" aria-hidden={copy ? true : undefined}>
                  {list.map((review, i) => (
                    <ReviewCard key={i} review={review} />
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
