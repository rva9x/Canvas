/* What is being promoted, in the place where the duck stood: on the table and through the rooms (inside .traveler,
   which the engine moves), and on the screen of the edit room as the finished cut. An ordinary paper clip, whatever
   it is that gets attached: an app, a product or a person. The pictures are renders in the rooms' own light.
   On the table it is only a projection (Holo.tsx); from the next room on the real one goes its way. */
import { M } from '../../media';
import { initialFinish } from '../tour/finish';

export const CLIP = M + 'thing-clip.webp';

export default function Yours({ film = false }: { film?: boolean }) {
  // The local canyon version has a live video on the Edit monitor.
  if (film && import.meta.env.DEV && initialFinish === 'canyon') return null;
  return (
    <span className={film ? 'stYours film' : 'stYours'} role="img" aria-label="Your app, your product or you">
      <img src={CLIP} alt="" draggable={false} />
      {!film && initialFinish === 'canyon' && (
        // Each view is the central 224 × 384 crop of the same 448 px square.
        <canvas hidden width={224} height={384} aria-hidden="true"
          style={{ position: 'absolute', inset: 0, margin: 'auto', width: '50%', height: 'auto' }} />
      )}
    </span>
  );
}
