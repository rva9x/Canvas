/* The tour (#tour): five studio rooms seen through one pane, with the room tabs under it.
   The engine (src/engine/site.js) slides the rail from room to room, changes the heading and the line under it
   to the room's own, and writes the button under the tabs. */
import { navTypes, roomHeadings, tourLines } from '../data/site';
import BrainstormRoom from './tour/BrainstormRoom';
import EditRoom from './tour/EditRoom';
import FilmRoom from './tour/FilmRoom';
import ResearchRoom from './tour/ResearchRoom';
import ScriptRoom from './tour/ScriptRoom';
import Tabs from './tour/Tabs';

/* The rooms from left to right on the rail: the order of `rooms` in the data, which names them */
const SPACES = [BrainstormRoom, ResearchRoom, ScriptRoom, FilmRoom, EditRoom];

export default function Tour() {
  return (
    <section id="tour" className="tour">
      <div className="tourpin" data-nav={navTypes[0]}>
        <div className="roomhead">
          {/* the room's number and the "play tour" button: both stay hidden, the engine writes to them */}
          <div hidden className="tracker">
            <b />
          </div>
          <h2>{roomHeadings[0]}</h2>
          <button className="guide" hidden aria-pressed="false" />
        </div>
        <div className="subtitle">{tourLines()[0]}</div>
        <div className="gallery">
          <div className="rail">
            {SPACES.map((Space, order) => (
              <Space key={order} order={order} />
            ))}
          </div>
        </div>
        <div className="railfoot">
          <Tabs />
          <div className="quote" aria-live="polite" />
        </div>
      </div>
    </section>
  );
}
