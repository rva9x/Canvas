/* The film room, fourth on the tour: the shoot coach and the tool picker on set,
   the flash that goes off and the camera frame with its REC light. */
import Room, { Workers, type Figure } from './Room';

/* The shoot coach on the left, the tool picker on the right */
const CAST: Figure[] = [[4, 0, 19, 16.8], [7, 1, 75, 15]];

export default function FilmRoom({ order }: { order: number }) {
  return (
    <Room order={order} art={1}>
      <Workers cast={CAST} />
      <div className="strobe" />
      {/* the four corners of the camera frame, and REC */}
      <div className="onSet">
        <span className="brackets">
          <i />
          <i />
          <i />
          <i />
          <b>REC</b>
        </span>
      </div>
    </Room>
  );
}
