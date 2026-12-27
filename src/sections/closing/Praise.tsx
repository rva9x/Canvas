/* Reviews (#testimonials): two continuously scrolling columns with a shared pause control. */
import { useEffect, useState } from 'react';
import { Arrow, PauseGlyph } from '../../components/icons';
import { highlights, type Review } from '../../data/site';
import './praise-tones.css';

/* EXPLORATION (2026-12-26): heavier colour blocks for the wall. ?reviews=now|a|b|c|d shows the switch and picks a tone
   (praise-tones.css); without the parameter the page is as it was. This block, <ToneSwitch> and that file go once one is chosen. */
const tones = [
  ['now', '原样'],
  ['a', 'A 灰加重'],
  ['b', 'B 黑灰相间'],
  ['c', 'C 全黑'],
  ['d', 'D 整块黑底'],
] as const;
const asked = new URLSearchParams(location.search).get('reviews');
const firstTone = tones.find(([key]) => key === asked)?.[0];

/* keeps its own state and writes the tone on the section itself: the section is not drawn again, since the page's
   script has changed the pause button inside it */
function ToneSwitch({ first }: { first: string }) {
  const [tone, setTone] = useState(first);
  useEffect(() => {
    const section = document.getElementById('testimonials');
    if (!section) return;
    if (tone === 'now') delete section.dataset.tone;
    else section.dataset.tone = tone;
    const here = new URL(location.href);
    here.searchParams.set('reviews', tone);
    history.replaceState(null, '', here);
  }, [tone]);
  return (
    <div className="toneSwitch" role="group" aria-label="explore: colours of the review cards">
      <span>探索 · 评价色块</span>
      {tones.map(([key, label]) => (
        <button key={key} aria-pressed={key === tone} onClick={() => setTone(key)}>
          {label}
        </button>
      ))}
    </div>
  );
}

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
  return (
    <section id="testimonials" className="endWidth" aria-labelledby="reviewsTitle" data-tone={firstTone && firstTone !== 'now' ? firstTone : undefined}>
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
        {firstTone && <ToneSwitch first={firstTone} />}
      </div>
      <div className="reviewWindow" role="group" aria-label="Creator reviews">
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
