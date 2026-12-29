import { useRef, type FormEvent } from 'react';
import { Arrow } from '../components/icons';
import { guests } from '../data/site';
import { engine } from '../engine/handle';
import Roundtable from './hero/Roundtable';
import { INTRO } from './hero/roles';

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
      input.setCustomValidity('Enter a link, like example.com.');
      input.reportValidity();
    }
  };
  return (
    <form className="rtField" noValidate onSubmit={submit}>
      <input ref={field} type="text" placeholder={innerWidth > 760 ? 'Paste your link, or a hit you love' : 'Your link, or a hit'} aria-label="Product link" maxLength={1000} autoComplete="url" inputMode="url" onInput={e => e.currentTarget.setCustomValidity('')} />
      <button aria-label="Start free with your product link">
        Start free <Arrow />
      </button>
    </form>
  );
}

export default function Hero() {
  return (
    <section className="hero" id="home" data-show="6" data-spin="d" data-intro={INTRO === 'off' ? undefined : INTRO}>
      <div className="copy">
        <h1>
          Your AI content team,
          <br />
          built to go viral.
        </h1>
        <div className="actions">
          <LinkField />
        </div>
      </div>
      <Roundtable />
      {/* The scroll engine still measures a landing mark per guest. */}
      {guests.map((_, i) => (
        <i key={i} className={'pos p' + i} />
      ))}
    </section>
  );
}
