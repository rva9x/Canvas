/* The top of the meeting table under the three that can be chosen (TablePick.tsx). Yiru, 2026-12-29, on the wooden one of the
   photograph: the three "和桌子融为一体了 … 桌子的材质很接近，然后就很杂乱": the bottle is the brown of the wood, and grain, papers and notes lay
   right behind the things. So the top is white and plain, like the round table the crew comes from in the hero: no grain, no papers.
   (Polished metal is for the long desks of the other rooms: public/media/metal1 to 4, tour/finish.ts.)
   Laid out in the photograph's own frame (2304 x 1080): it lies in the layer that already covers the table in it, so it stands in front
   of the back row and behind the front one as before. How the names and shadows follow: table-top.css. */
import { useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import './table-top.css';

/** face: the top; side: its edge, and turn: where the edge turns away; line: the light on the edge between them */
const PAINT = { face: '#eceef1', side: '#d6dae0', turn: '#bfc4cc', line: '#fff' }, X = 1152;

export default function TableTop() {
  const [mask, setMask] = useState<HTMLElement | null>(null);
  useLayoutEffect(() => {
    const el = document.querySelector<HTMLElement>('#tour .r0 .tablemask');
    el?.classList.add('topDrawn');
    setMask(el);
    return () => el?.classList.remove('topDrawn');
  }, []);
  if (!mask) return null;
  return createPortal(
    <svg className="topArt" viewBox="0 0 2304 1080" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="topTurn"><stop offset="0" stopColor={PAINT.turn} /><stop offset=".22" stopColor={PAINT.side} /><stop offset=".78" stopColor={PAINT.side} /><stop offset="1" stopColor={PAINT.turn} /></linearGradient>
      </defs>
      <path d="M728 689 A424 71 0 0 1 1576 689 L1576 708 A424 79 0 0 1 728 708Z" fill="url(#topTurn)" />
      <ellipse cx={X} cy="689" rx="423" ry="70" fill={PAINT.line} />
      <ellipse cx={X} cy="688.2" rx="422.4" ry="69.4" fill={PAINT.face} />
    </svg>, mask);
}
