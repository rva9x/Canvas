/* The film this screen opens on: the first cut. "test a new hook" swaps in the second one; the engine then
   rewrites the title, the clip and the download link (loadCut in src/engine/site.js). */
import { movies } from '../../media';

/** the film's working title */
export const title = 'my $2 luxury vacation';
/** the clip of the first cut */
export const film: string = movies[0];
/** the file name the first cut is saved under */
export const saveAs = '2mv-Vacation-A.mp4';
