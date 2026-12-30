/* After the canvas: who the crew are (Yiru, 2026-12-29: the introduction comes after "Your video, shot by shot."), as eight
   work badges (CrewBadges.tsx). Not on a phone. Styles: public/styles/hero-round.css (.stMeet). */
import CrewBadges from './CrewBadges';

export default function Meet() {
  return <section className="stMeet" id="crew" aria-labelledby="stMeetTitle"><CrewBadges /></section>;
}
