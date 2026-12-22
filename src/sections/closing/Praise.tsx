/* Reviews (#testimonials): the heading with its pause button, then two rows of review cards that run sideways. */
import { Arrow, PauseGlyph } from '../../components/icons';
import { highlights, type Review } from '../../data/site';

/* the initials on the four round heads beside the heading */
const heads = ['M', 'D', 'P', 'J'];

function ReviewCard({ review: [name, role, line] }: { review: Review }) {
  return (
    <article>
      <div>
        <b>{name[0]}</b>
        <span>
          {name}
          <small>{role}</small>
        </span>
      </div>
      <p>{line}</p>
    </article>
  );
}

export default function Praise() {
  return (
    <section id="testimonials" className="endWidth">
      <div className="praiseIntro">
        <h2>Why creators choose 2mv</h2>
        <div className="fanHeads">
          {heads.map((letter) => (
            <b key={letter}>{letter}</b>
          ))}
        </div>
        <p>trusted by 170+ brands &amp; creators</p>{' '}
        <a href="https://www.2mv.ai/#testimonials" target="_blank" rel="noopener noreferrer">
          highlights from 2mv reviews <Arrow />
        </a>{' '}
        <button className="pausePraise">
          <PauseGlyph /> pause
        </button>
      </div>
      <div className="reviewWindow">
        {highlights.map((list, row) => (
          <div key={row} className="reviewRun">
            {/* each list is drawn twice, so the row can run without an end; the second copy is hidden from screen readers */}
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
    </section>
  );
}
