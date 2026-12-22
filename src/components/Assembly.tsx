/* The round table with the team sitting at it: once inside the first room of the tour, once as the lead
   picture of "your video is ready to post", where the duck stands on it. Seats come from `projection`. */
import type { ReactNode } from 'react';
import { projection, roster, studioSeats } from '../data/site';
import { Img, Puppet, Surface } from './parts';

export default function Assembly({ size, children }: { size: 'insideRoom' | 'leader'; children?: ReactNode }) {
  const inside = size === 'insideRoom';
  const [seats] = projection[inside ? 'room' : 'hero'];
  return (
    <div className={'assembly ' + size}>
      <div className="tableShadow" />
      {(inside ? studioSeats : roster).map(([who, dir], i) => {
        const [x, y, w] = seats[i];
        return <Puppet key={i} who={who} dir={dir} className={'member seat' + i} style={{ '--delay': i * 0.062 + 0.08 + 's', left: x + '%', bottom: y + '%', width: w + '%' }} />;
      })}
      {inside ? (
        <div className="tablemask" style={{ clipPath: 'polygon(' + projection.rim.map(([x, y]) => x + '% ' + (100 - y) + '%').join(',') + ')' }}>
          <Surface name="room0" />
        </div>
      ) : (
        <Surface name="table" />
      )}
      {!inside && (
        <div className="heroasset">
          <Img name="duck" className="subject" />
        </div>
      )}
      {children}
    </div>
  );
}
