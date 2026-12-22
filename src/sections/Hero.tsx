/* First screen: "Meet Your Viral Team." with the link field as the way in. The five figures are LandingTeam. */
import { useRef, type FormEvent } from 'react';
import { Arrow, Play } from '../components/icons';
import { guests } from '../data/site';
import { engine } from '../engine/handle';

/** The link field. A product link opens the canvas demo with it; an empty field opens "what are we making?". */
function LinkField() {
  const field = useRef<HTMLInputElement>(null);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const input = field.current!;
    input.setCustomValidity('');
    const link = input.value.trim();
    if (!link) return document.querySelector<HTMLElement>('header.nav [data-start]')?.click();
    try {                                                    /* the same test the page's own link form makes */
      const url = new URL(/^[a-z]+:/i.test(link) ? link : 'https://' + link);
      if (!['https:', 'http:'].includes(url.protocol) || !url.hostname.includes('.') || url.username || url.password) throw Error();
      engine.current?.openCanvas(false, { kind: '2mv-product', link: url.href, label: 'product link' });
    } catch {
      input.setCustomValidity('Enter a product link, like example.com/product.');
      input.reportValidity();
    }
  };
  return (
    <form className="newLink mvHeroLink" noValidate onSubmit={submit}>
      <input ref={field} type="text" placeholder="paste a product link" aria-label="Product link" maxLength={1000} autoComplete="url" inputMode="url" onInput={e => e.currentTarget.setCustomValidity('')} />
      <button aria-label="Start free with your product link">
        start free <Arrow />
      </button>
    </form>
  );
}

export default function Hero() {
  return (
    <section className="hero" id="home">
      <div className="copy">
        <div className="eyebrow mvEyebrow">the first AI agent team for organic viral video</div>
        <h1>Meet Your Viral Team.</h1>
        <p>Share your product link. Get a video you can post.</p>
        <div className="actions">
          <LinkField />
          <div className="mvUnder">
            <span className="mvFine">Free credits to start.</span>
            <a className="see" href="#examples">
              <i>
                <Play />
              </i>
              browse templates
            </a>
          </div>
        </div>
      </div>
      {/* where each figure lands */}
      {guests.map((_, i) => (
        <i key={i} className={'pos p' + i} />
      ))}
      <a href="#proof" className="tourjump">
        <span>see how 2mv works</span>
        <Arrow />
      </a>
    </section>
  );
}
