/* Wires between canvas cards, drawn from where the cards really stand. */

/** one wire: where it leaves, where it arrives, and the colour of the dot at its end */
export type Wire = { x1: number; y1: number; x2: number; y2: number; color: string };

/** the dot colour of each kind of card */
export const WIRE_COLOR: Record<string, string> = {
  pattern: '#b8bbbf', hooks: 'var(--type-hook)', script: 'var(--type-script)', shots: 'var(--type-shotlist)', video: '#b8bbbf', caption: 'var(--type-caption)'
};

/** an element's box inside `ref`, in `ref`'s own pixels, whatever scale either is drawn at */
export function boxIn(el: Element, ref: HTMLElement) {
  const r = el.getBoundingClientRect(), o = ref.getBoundingClientRect(), k = o.width / ref.offsetWidth || 1;
  return { x: (r.left - o.left) / k, y: (r.top - o.top) / k, w: r.width / k, h: r.height / k };
}

/** where a card's wire leaves it: beside the row in use if it has one, else its right edge
    (a card with a cover and a sheet is entered and left at the sheet, .72 of the way down) */
export function portOf(card: Element, ref: HTMLElement) {
  const c = boxIn(card, ref), used = card.querySelector('.is-used');
  if (used) { const b = boxIn(used, ref); return { x: c.x + c.w + 6, y: b.y + b.h / 2 }; }
  return { x: c.x + c.w, y: c.y + c.h * (card.classList.contains('mv-pattern') ? 0.72 : 0.5) };
}

export function Wires({ wires }: { wires: Wire[] }) {
  const f = (v: number) => v.toFixed(1);
  return (
    <>
      {wires.map(({ x1, y1, x2, y2, color }, n) => {
        const d = Math.max(34, Math.abs(x2 - x1) * 0.5);
        return (
          <g key={n}>
            <path className="mv-wire" d={'M' + f(x1) + ' ' + f(y1) + 'C' + f(x1 + d) + ' ' + f(y1) + ' ' + f(x2 - d) + ' ' + f(y2) + ' ' + f(x2) + ' ' + f(y2)} />
            <circle className="cv-end" cx={f(x2)} cy={f(y2)} r="6.5" fill={color} />
          </g>
        );
      })}
    </>
  );
}
