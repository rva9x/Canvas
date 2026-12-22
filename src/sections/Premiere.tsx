/* "Your video is ready to post" and the canvas board under it (#premiere). One table with the team and one
   finder with the film serve both views: the engine carries them from the first onto the board with the scroll.
   On the board the table is the canvas's own flat round table, with names and a thought bubble
   (src/components/canvas/table.tsx). */
import { useRef } from 'react';
import Assembly from '../components/Assembly';
import { Desk, Names, useCanvasTable } from '../components/canvas/table';
import { Heart } from '../components/icons';
import Board from './premiere/Board';
import Finder from './premiere/Finder';
import Live from './premiere/Live';

export default function Premiere() {
  const root = useRef<HTMLElement>(null);
  useCanvasTable(root);
  return (
    <section ref={root} id="premiere" aria-label="Premiere and Canvas">
      {/* where "canvas" in the menu lands */}
      <div id="canvas" aria-hidden="true" />
      <div className="mix">
        <Live />
        <Board />
        <Assembly size="leader">
          <Desk />
          <Names />
        </Assembly>
        <Finder />
        {/* a viewer's comment on the shot that is playing; the engine writes it */}
        <div className="response" hidden aria-hidden="true" />
        <button className="heart" aria-label="Like video" aria-pressed="false">
          <Heart />
        </button>
      </div>
    </section>
  );
}
