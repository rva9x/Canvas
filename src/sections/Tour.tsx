/* The tour (#tour): five studio rooms seen through one pane, with the room tabs under it.
   The engine (src/engine/site.js) slides the rail from room to room, changes the heading and the line under it
   to the room's own, and writes the button under the tabs. */
import { navTypes, roomHeadings, tourLines } from '../data/site';
import BrainstormRoom from './tour/BrainstormRoom';
import { useCanyonView } from './tour/CanyonWindow';
import EditRoom from './tour/EditRoom';
import FilmRoom from './tour/FilmRoom';
import ResearchRoom from './tour/ResearchRoom';
import ScriptRoom from './tour/ScriptRoom';
import StudioDaylight from './tour/StudioDaylight';
import Tabs from './tour/Tabs';
import { trainPreview as train } from './tour/finish';
import './tour/canyon.css';

/* The rooms from left to right on the rail: the order of `rooms` in the data, which names them */
const SPACES = [BrainstormRoom, ResearchRoom, ScriptRoom, FilmRoom, EditRoom];
/* An opt-in local preview. Keep the scenery out of the default page and production bundle. */
if (import.meta.env.DEV && train) void import('./tour/train/train.css');

export default function Tour() {
  const gallery = useCanyonView();
  const rail = (
    <div className={train ? 'rail train' : 'rail'}>
      {SPACES.map((Space, order) => (
        <Space key={order} order={order} />
      ))}
    </div>
  );
  return (
    <section id="tour" className="tour">
      <StudioDaylight />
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
        <div ref={gallery} className={train ? 'gallery trainCabin' : 'gallery'}>
          {train ? <div className="trainWindow">{rail}</div> : rail}
        </div>
        <div className="railfoot">
          <Tabs />
          <div className="quote" aria-live="polite" />
        </div>
      </div>
    </section>
  );
}
