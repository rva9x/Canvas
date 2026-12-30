/* What each of the crew does, for the screen that introduces them (story/CrewRing.tsx). One job each, the one their name leads
   you to expect; nobody posts, plans a calendar, adds sound or follows results, since no agent does (2026-12-29). By their
   numbers (studioTeam), in the order the work is done. */
import { nameOf, ORDER } from './intros';

const WORK: Record<number, string> = {
  0: 'Decides what your video is about.',
  2: 'Breaks down popular videos in your niche.',
  5: 'Writes your script and times every line.',
  3: 'Scores the script as a viewer would.',
  4: 'Plans the camera work for each shot.',
  7: 'Matches each shot to the right AI model.',
  1: 'Sorts your photos and clips by shot.',
  6: 'Checks every claim about your product.'
};
/** in the order they sit; the name is the one on the table */
export const ROLES = ORDER.map(who => ({ who, name: nameOf(who)[1], tone: nameOf(who)[2], does: WORK[who] }));
