/* Questions (#faq): the heading with the mail link, then one fold-out row per question. The first row starts open;
   the engine closes the others when one opens (src/engine/site.js). */
import { Arrow, Chevron } from '../../components/icons';
import { facts, faqRows } from '../../data/site';

type Paragraph = { className?: string; body: string };

/* An answer is usually one paragraph of plain words. One answer in the list carries markup: it closes its
   paragraph and opens more (`</p><p class="inspo">…`). This cuts an answer at those joins. */
function paragraphs(answer: string): Paragraph[] {
  return answer.split('</p>').map((part) => {
    const opening = /^<p(?: class="([^"]*)")?>/.exec(part);
    return opening ? { className: opening[1], body: part.slice(opening[0].length) } : { body: part };
  });
}

function Answer({ text }: { text: string }) {
  return paragraphs(text).map(({ className, body }, i) =>
    /* a paragraph with links inside is drawn from its markup; plain words are drawn as words */
    /[<&]/.test(body) ? (
      <p key={i} className={className} dangerouslySetInnerHTML={{ __html: body }} />
    ) : (
      <p key={i} className={className}>
        {body}
      </p>
    ),
  );
}

export default function Faq() {
  return (
    <section id="faq" className="endWidth" aria-labelledby="faqTitle">
      <div className="ask">
        <h2 id="faqTitle">Frequently asked questions</h2>
        <div>
          Still have a question?
          <a href={'mailto:' + facts.contact}>
            {facts.contact} <Arrow />
          </a>
        </div>
      </div>
      <div className="faqStack">
        {faqRows.map(([question, answer], i) => (
          <details key={i} name="studio-faq" open={!i}>
            <summary>
              {question}
              <i aria-hidden="true"><Chevron /></i>
            </summary>
            <div className="faqAnswer">
              <Answer text={answer} />
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
