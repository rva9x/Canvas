/* The room tabs under the pane, one for each room: the portrait of someone who works in it, and its name.
   The engine marks the room you are in. */
import { Img, type Vars } from '../../components/parts';
import { rooms } from '../../data/site';

/* What each tab shows next to its name: the colour behind the portrait, and the portrait */
const LOOKS: [tint: string, portrait: string][] = [
  ['#eadeff', 'a00'],
  ['#d5efd8', 'a20'],
  ['#efdfcd', 'a50'],
  ['#ffebbc', 'a40'],
  ['#d0e5ff', 'a30'],
];

export default function Tabs() {
  return (
    <div className="tabs" role="group" aria-label="Studio rooms">
      {rooms.map(([name, label], i) => {
        const [tint, portrait] = LOOKS[i];
        const colour: Vars = { '--portrait': tint };
        return (
          <button key={i} data-room={i} aria-label={name} style={colour}>
            {' '}
            <span className="navPortrait">
              <Img name={portrait} />
            </span>{' '}
            <span className="roomLabel">{label}</span>
          </button>
        );
      })}
    </div>
  );
}
