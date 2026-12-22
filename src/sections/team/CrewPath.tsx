/* The line the work travels along: your product link, the eight members of the team, your video. */
import { Play, ProductLink } from '../../components/icons';
import { Img } from '../../components/parts';
import { studioTeam } from '../../data/site';
import CrewChoice from './CrewChoice';

/** `chosen` is the place in the list of the member that is up. */
export default function CrewPath({ chosen }: { chosen: number }) {
  return (
    <div className="crewPath">
      <button type="button" className="crewSource" data-start="" aria-label="Add your product link" aria-haspopup="dialog">
        <i>
          <ProductLink />
        </i>
        <small>Your product link</small>
      </button>
      <div className="crewList" role="group" aria-label="Meet Your Viral Team">
        {studioTeam.map((member, k) => (
          <CrewChoice key={member[0]} member={member} chosen={k === chosen} />
        ))}
      </div>
      <button className="crewFilm" type="button" data-play="" aria-label="Play the finished 2mv video">
        <i>
          <Img name="f1" />
          <Play />
        </i>
        <small>Your video</small>
      </button>
    </div>
  );
}
