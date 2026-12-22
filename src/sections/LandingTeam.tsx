/* The five figures of the first screen. They fly down the page with the scroll (src/engine/site.js). */
import { Puppet } from '../components/parts';
import { guests } from '../data/site';

export default function LandingTeam() {
  return (
    <div className="landingTeam">
      {guests.map(([who, dir], i) => (
        <Puppet key={i} who={who} dir={dir} className={'arrivals guest' + i} />
      ))}
    </div>
  );
}
