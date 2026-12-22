/* The controls under the line: pause / replay the introductions, which member is up, skip to the tour.
   The engine draws the icon of the first button and keeps the count as the introductions run. */
import { Arrow } from '../../components/icons';
import { studioTeam } from '../../data/site';

/** a count the way the dock shows it: 1 → "01" */
const twoDigits = (n: number): string => String(n).padStart(2, '0');

/** `at` is the place in the list of the member that is up. */
export default function CrewDock({ at }: { at: number }) {
  return (
    <div className="castDock">
      <div className="crewControls">
        <button className="crewPlay" type="button" aria-label="Pause introductions" />
        <span className="crewCount" aria-hidden="true">
          <b>{twoDigits(at + 1)}</b>
          {' / ' + twoDigits(studioTeam.length)}
        </span>
        <a className="crewNext" href="#tour">
          <span>Skip intro</span>
          <Arrow />
        </a>
      </div>
    </div>
  );
}
