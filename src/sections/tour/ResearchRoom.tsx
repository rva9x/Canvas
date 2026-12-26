/* The research room, second on the tour: stills roll past a glass until ten references come to rest,
   three get ticked, and the matching templates show. */
import { Arrow, LineIcon } from '../../components/icons';
import { Img } from '../../components/parts';
import { comparison, reels, scanReel } from '../../data/site';
import Room, { Workers, type Figure } from './Room';
import TemplatePicks from './TemplatePicks';
import { vistaPreview } from './finish';

/* The researcher and the reviewer, one on each side of the glass */
const CAST: Figure[] = [[2, 2, 14.8, 16.8], [3, 1, 85.2, 16.7]];

/* Stills that roll past before the references come to rest: four rows of five */
const PASSING: string[] = [
  's5', 's13', 's7', 's15', 'source10_5', 'source2_5', 's2', 's9', 's14', 's12',
  's8', 's1', 's0', 's10', 's3', 's15', 's5', 's6', 's9', 's2',
];

/* The tick on a chosen reference */
const TICK = '<path stroke-width="3.4" d="m5 12 4 4L19 6"/>';

/** The roll behind the glass. Its last two rows are the references of `scanReel`, which can be ticked;
    a clip that is in `comparison` shows the first still of its sequence instead of its cover. */
function ReferenceRoll() {
  return (
    <div className="refRoll" role="group" aria-label="Select your references">
      {PASSING.map((name, i) => (
        <span key={i} className="refTile" aria-hidden="true">
          <Img name={name} />
        </span>
      ))}
      {scanReel.map(id => {
        /* every clip in `scanReel` is one of the `reels` */
        const entry = comparison.find(c => c.id === id), name = reels.find(r => r[0] === id)![1];
        return (
          <button key={id} data-source={id} className="refTile" aria-label={'Select ' + name + ' reference'} aria-pressed="false">
            <Img name={entry ? entry.seq[0] : 'cover' + id} />
            <i>
              <LineIcon path={TICK} />
            </i>
          </button>
        );
      })}
    </div>
  );
}

export default function ResearchRoom({ order }: { order: number }) {
  return (
    <Room
      order={order}
      art={4}
      numbered={false}
      onGlass={!vistaPreview && (
        <>
          <button type="button" className="sourceLink" aria-haspopup="dialog">
            References <Arrow />
          </button>
          <button type="button" className="openLibrary" aria-haspopup="dialog">
            Browse templates <Arrow />
          </button>
        </>
      )}
    >
      <div className="study">
        <div className="optic refGlass">
          <div className="refWindow">
            <ReferenceRoll />
            {/* the line of light that sweeps down the roll */}
            <div className="scanRay" />
          </div>
          <TemplatePicks />
        </div>
      </div>
      <Workers cast={CAST} />
    </Room>
  );
}
