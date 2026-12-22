/* The room tabs under the pane, one for each room. A tab carries three pictures (a portrait, a still,
   an icon); the styles show the one that goes with the tour's data-nav. The engine marks the room you are in. */
import { LineIcon } from '../../components/icons';
import { Img, type Vars } from '../../components/parts';
import { glyphs, rooms } from '../../data/site';

/* What each tab shows next to its name: the colour behind the portrait, the portrait, a still from the room */
const LOOKS: [tint: string, portrait: string, shot: string][] = [
  ['#eadeff', 'a00', 'bare3'],
  ['#d5efd8', 'a20', 'cover10'],
  ['#efdfcd', 'a50', 'rough2'],
  ['#ffebbc', 'a40', 'rough8'],
  ['#d0e5ff', 'a30', 'rough15'],
];

export default function Tabs() {
  return (
    <div className="tabs" role="group" aria-label="Studio rooms">
      {rooms.map(([name, label], i) => {
        const [tint, portrait, shot] = LOOKS[i];
        const colour: Vars = { '--portrait': tint };
        return (
          <button key={i} data-room={i} aria-label={name} style={colour}>
            {' '}
            <span className="navPortrait">
              <Img name={portrait} />
            </span>{' '}
            <span className="navShot">
              <Img name={shot} />
            </span>{' '}
            <LineIcon path={glyphs[i]} />
            <span className="roomLabel">{label}</span>
          </button>
        );
      })}
    </div>
  );
}
