/* "Meet Your Viral Team" (#team): eight figures in a line between "your product link" and "your video".
   The engine introduces them one after another and writes who is up into #crewDetail. */
import { ThemeToggle } from '../components/parts';
import { studioTeam } from '../data/site';
import CrewDock from './team/CrewDock';
import CrewPath from './team/CrewPath';

/* The member the screen opens on: the first of the list. */
const opening = 0;

export default function Team() {
  const [, label, , detail] = studioTeam[opening];
  return (
    <section id="team" data-cast="line" data-stage="light" aria-labelledby="teamTitle">
      <div className="teamStage">
        <ThemeToggle />
        <div className="teamWidth">
          <div className="crewHeader">
            <h2 id="teamTitle">
              Meet Your <span>Viral Team.</span>
              <span className="flowHead">Working for you, around the clock.</span>
            </h2>
            <p className="flowIntro">
              Give 2mv your product link. Eight AI agents turn it into a video you can post. No prompts or editing needed.
            </p>
            <p className="altIntro">2mv’s eight AI agents turn your product link into a video you can post.</p>
          </div>
          <CrewPath chosen={opening} />
          <div id="crewDetail" aria-live="polite" aria-atomic="true">
            <strong>{label}</strong>
            <span>{detail}</span>
          </div>
          <CrewDock at={opening} />
        </div>
      </div>
    </section>
  );
}
