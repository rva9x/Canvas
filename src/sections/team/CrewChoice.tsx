/* One member of the team in the line: the figure, its dot on the track, its name. */
import { Img } from '../../components/parts';
import type { Vars } from '../../components/parts';
import { studioSeats } from '../../data/site';
import type { TeamMember } from '../../data/site';

/** the way a figure faces in its seat at the table: 0 front, 1 left, 2 right */
const seatDir = (who: number): number => studioSeats.find(([seat]) => seat === who)?.[1] ?? 0;

/** The ring around the dot. It fills while the member is being introduced (pathLength 1 = once around). */
const Ring = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="9.8" pathLength="1" />
  </svg>
);

export default function CrewChoice({ member: [who, label, tone], chosen }: { member: TeamMember; chosen: boolean }) {
  const dir = seatDir(who);
  const style: Vars = { '--tone': tone };
  return (
    <button
      className="crewChoice"
      type="button"
      data-agent={who}
      aria-pressed={chosen}
      style={style}
      aria-controls="crewDetail"
      aria-label={label}
    >
      <span className="crewSlot">
        <span className="crewSprite">
          <span className="crewLight">
            <Img name={'a' + who + '0'} className="frontView" />
            {/* a figure that sits sideways at the table brings that view along too */}
            {dir !== 0 && <Img name={'a' + who + dir} className="seatView" />}
          </span>
        </span>
      </span>
      <span className="crewTrack" aria-hidden="true">
        <i>
          <Ring />
        </i>
      </span>
      <span className="crewName">{label}</span>
    </button>
  );
}
