/* Where the finished cut stands on the canvas screen (FinalCut.tsx), for the two that have to agree on it: the cut,
   and the canvas that plays in the frame (Flow.tsx tells it to keep that part clear). */
import { KIND_ROOMS } from './kind';

/** There is a cut to land: the rooms show what is promoted, and the edit room plays its film. */
export const CUT_ON: boolean = KIND_ROOMS;
/** The share of the frame's width, on its right, that is the cut's. */
export const CUT_SHARE = .2;
