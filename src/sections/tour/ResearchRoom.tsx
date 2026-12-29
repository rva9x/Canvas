/* The research room, second on the tour: stills roll past a glass until ten references come to rest,
   three get ticked, and the matching templates show.
   In the local preview every post on the roll is about what is promoted (story/kind.ts): the headphones, the app or Blue. */
import { Arrow, LineIcon } from '../../components/icons';
import { comparison, reels, scanReel } from '../../data/site';
import ResearchPost, { useKindWall } from './ResearchPost';
import Room, { Workers, type Figure } from './Room';
import TemplatePicks from './TemplatePicks';
import { vistaPreview } from './finish';

/* The researcher and the reviewer, one on each side of the glass */
const CAST: Figure[] = [[2, 2, 14.8, 16.8], [3, 1, 85.2, 16.7]];

/* Each still carries its source post so the caption and reactions travel with the image. */
type Still = [image: string, post: number];
const PASSING: Still[] = [
  ['s5', 7], ['s13', 8], ['s7', 9], ['s15', 7], ['source10_5', 10],
  ['source2_5', 2], ['s2', 12], ['s9', 13], ['s14', 10], ['s12', 7],
  ['s8', 11], ['s1', 10], ['s0', 8], ['s10', 9], ['s3', 3],
  ['s15', 7], ['s5', 7], ['s6', 5], ['s9', 13], ['s2', 12],
];

/* Four rows of stills pass before the two rows of five selectable posts. */
const roll = [...PASSING, ...scanReel];

/* The tick on a chosen reference */
const TICK = '<path stroke-width="3.4" d="m5 12 4 4L19 6"/>';

/** The roll behind the glass. Its last two rows are the references of `scanReel`, which can be ticked;
    a clip that is in `comparison` shows the first still of its sequence instead of its cover.
    Where the wall is about what is promoted, each of the thirty places shows that kind's post instead. The places and
    their buttons stay the same ones when the kind changes (the engine holds them): only pictures and texts change. */
function ReferenceRoll() {
  const wall = useKindWall();
  return (
    <div className="refRoll" role="group" aria-label="Select your references">
      {roll.map((item, i) => {
        if (typeof item !== 'number') return (
          <span key={'still-' + i} className="refTile" aria-hidden="true">
            <ResearchPost poster={item[0]} id={item[1]} post={wall?.passing[i]} />
          </span>
        );
        const id = item, post = wall?.reel[id];
        /* every clip in `scanReel` is one of the `reels` */
        const entry = comparison.find(c => c.id === id), name = reels.find(r => r[0] === id)![1];
        return (
          <button key={id} data-source={id} className="refTile" aria-label={'Select ' + (post ? '@' + post.by + ', ' + post.says : name) + ' reference'} aria-pressed="false">
            <ResearchPost poster={entry ? entry.seq[0] : 'cover' + id} id={id} post={post} preview />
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
          {!vistaPreview && <TemplatePicks />}
        </div>
        {vistaPreview && <TemplatePicks />}
      </div>
      <Workers cast={CAST} />
    </Room>
  );
}
