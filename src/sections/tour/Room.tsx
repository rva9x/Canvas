/* One room of the tour: its photograph, whatever stands inside, the glass pane in front
   and the button over it that knocks on the glass. */
import type { ReactNode } from 'react';
import { Puppet, Surface } from '../../components/parts';
import { rooms } from '../../data/site';
import { CanyonWindow } from './CanyonWindow';
import { CabinLight } from './StudioDaylight';

/** Someone standing in a room: who (see `roles`), the way it faces, where its middle is from the left
    and how wide it is, both in % of the room. */
export type Figure = [who: number, dir: number, x: number, w: number];

/** The people working in a room. The engine makes them sway and talk. */
export const Workers = ({ cast }: { cast: Figure[] }) => (
  <>
    {cast.map(([who, dir, x, w]) => (
      <Puppet key={who} who={who} dir={dir} className="worker" style={{ '--x': x + '%', '--w': w + '%' }} />
    ))}
  </>
);

type Props = {
  /** place on the tour, 0–4: gives the name (see `rooms`) and the number on the glass */
  order: number;
  /** which photograph is behind it: room0 … room4 */
  art: number;
  /** Use a bare room and position its equipment separately, behind the cast. */
  backdrop?: { art: number; equipment: ReactNode };
  /** a second, mirrored copy of the photograph that fills the left wall; it gets its file from the engine (data-art) */
  wing?: boolean;
  /** the number in the corner of the glass */
  numbered?: boolean;
  /** buttons that sit on the glass, after the knock */
  onGlass?: ReactNode;
  /** what stands in the room */
  children: ReactNode;
};

export default function Room({ order, art, backdrop, wing = false, numbered = true, onGlass, children }: Props) {
  const [name] = rooms[order];
  const photo = backdrop?.art ?? art;
  return (
    <article className={'room r' + art} aria-label={name}>
      <div className="inside">
        <Surface name={'room' + photo} />
        <CanyonWindow art={photo} />
        {wing && <img className="scene-img wing" data-art={'room' + photo} alt="" draggable={false} />}
        <CabinLight art={photo} />
        {backdrop?.equipment}
        <div className="layer">{children}</div>
      </div>
      <div className="pane" />
      {numbered && <div className="numb">{'0' + (order + 1)}</div>}
      <button className="knock" aria-label={'Knock on the glass in ' + name} />
      <div className="ripple" />
      {onGlass}
    </article>
  );
}
