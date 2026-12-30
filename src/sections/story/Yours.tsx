/* What is being promoted, in the place where the duck stood (inside .traveler, which the engine moves through the rooms).
   It is what the visitor chose at the table (kind.ts). The pictures are cut-outs that stand in their squares as the
   engine's traveller does.
   On the table it is the one of the three in the middle (TablePick.tsx); from the next room on this one goes its way, and
   in the film room it changes its look on the beat (takes.ts). */
import { useLayoutEffect, useRef } from 'react';
import { calm } from '../hero/clock';
import { SETS, useKind } from './kind';

export default function Yours() {
  const set = SETS[useKind()], pic = useRef<HTMLImageElement>(null), first = useRef(true);
  /* something else is promoted: the new thing pops into the old one's place */
  useLayoutEffect(() => {
    if (first.current) { first.current = false; return; }
    if (!calm()) pic.current?.animate([{ scale: '.45', opacity: 0 }, { scale: '1.1', opacity: 1, offset: .62 }, { scale: '1', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.8,.3,1)' });
  }, [set]);
  return (
    <span className="stYours" role="img" aria-label={`What is promoted: ${set.thing}`}>
      <img ref={pic} src={set.obj} alt="" decoding="sync" draggable={false} />
    </span>
  );
}
