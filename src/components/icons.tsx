/* The page's small icons. The scroll engine (src/engine/site.js) keeps its own copies as text for the
   buttons it redraws while it runs (play / pause and the like); a shape changed here should be changed there too. */

export const Arrow = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 19 19 5M5 5h14v14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Play = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path fill="currentColor" d="M6 4.6Q6 2.5 7.9 3.6L21 11Q22.7 12 21 13L7.9 20.4Q6 21.5 6 19.4Z" />
  </svg>
);

export const Chevron = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 5l7 7-7 7" />
  </svg>
);

export const PauseGlyph = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <rect x="6" y="4" width="4.5" height="16" rx="1.3" />
    <rect x="14" y="4" width="4.5" height="16" rx="1.3" />
  </svg>
);

export const Heart = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M20.5 5.6c-2.3-2.4-6.1-1.9-8.5.9-2.4-2.8-6.2-3.3-8.5-.9-2.2 2.2-2.1 5.8.4 8.4l8.1 7.3 8.1-7.3c2.5-2.6 2.6-6.2.4-8.4Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.7" />
  </svg>
);

/** A 24 px line icon. `path` is the SVG markup inside it (the lists in src/data keep icons that way). */
export const LineIcon = ({ path }: { path: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" aria-hidden="true" dangerouslySetInnerHTML={{ __html: path }} />
);

export const Replay = () => <LineIcon path='<path d="M3 5v6h6m-6 0a9 9 0 1 1 3 8"/>' />;
export const Check = () => <LineIcon path='<path d="m6 12 4 4 8-8"/>' />;
export const Download = () => <LineIcon path='<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>' />;
export const ProductLink = () => (
  <LineIcon path='<path d="M10 13a4.4 4.4 0 0 0 6.5.2l3.3-3.3a4.3 4.3 0 0 0-6.1-6.1l-1.8 1.8M14 11a4.4 4.4 0 0 0-6.5-.2l-3.3 3.3a4.3 4.3 0 0 0 6.1 6.1l1.8-1.8"/>' />
);
