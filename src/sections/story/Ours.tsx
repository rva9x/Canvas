/* After the canvas: the method worked on 2mv's own accounts before it became a product. Three large figures, no clips
   (Yiru, 2026-12-29, out of four designs in words only; there are no clips to show yet).
   The figures are facts.proof (data/site.ts), from the trust line of the homepage copy. They need a check against the
   accounts before this screen is published; until then it is only drawn in development (App.tsx).
   Like the audience screen after it, this one is a stop: it fills the window and stays while the page scrolls on a little. */
import { useEffect, useRef } from 'react';
import { facts } from '../../data/site';
import { links } from './links';

const [[reach], [followers], [spend]] = facts.proof;
const FIGURES: [figure: string, label: string][] = [[reach, 'organic views'], [followers, 'followers'], [spend, 'ad spend']];

export default function Ours() {
  const ref = useRef<HTMLDivElement>(null);
  /* the headline and the figures come up one after the other when the screen comes into view; not when the figures come
     from the template before it (ScreenLinks.tsx) */
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const seen = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !links.ours) el.querySelectorAll('h2,dl>div').forEach((n, i) => n.animate(
        [{ opacity: 0, translate: '0 14px' }, { opacity: 1, translate: '0 0' }],
        { duration: 520, delay: i * 90, fill: 'backwards', easing: 'cubic-bezier(.21,.82,.26,1)' }
      ));
    }, { threshold: .1 });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  return (
    <section className="stOurs" id="ours" aria-labelledby="stOursTitle">
      {/* .stOursHold is what stays in the window (story.css, Stops.tsx) */}
      <div className="stOursHold" ref={ref}>
        <h2 id="stOursTitle">Proven on 2mv’s own accounts.</h2>
        <dl>
          {FIGURES.map(([figure, label]) => <div key={label}><dt>{label}</dt><dd>{figure}</dd></div>)}
        </dl>
      </div>
    </section>
  );
}
