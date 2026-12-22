/* Where the pictures and clips are (public/media), by the short names the page uses. */
import { files as table, M, BASE, MV_FILES, MV_EMBED, movieUrls, brand } from './engine/files.js';

/** every picture and clip by name: files.duck, files['a' + who + dir], files['cover' + id] … */
export const files = table as unknown as Record<string, string>;
/** length of example clip `id`, in seconds */
export const seconds = (id: number): number => (table as unknown as Record<string, number>)['seconds' + id];
/** a figure of the canvas team, as the canvas draws it (decode-expert, brain, critic …) */
export const crew = (name: string): string => (MV_FILES as Record<string, string>)['crew/' + name + '.webp'];
/** a still of the live canvas block */
export const poster = (name: string): string => (MV_FILES as Record<string, string>)['poster/' + name];
/** folder of the canvas that plays by itself (public/canvas) */
export const canvasEmbed: string = MV_EMBED;
/** the two finished films: the first cut and the one with the other hook */
export const movies: string[] = movieUrls;
/** the 2mv wordmark, as SVG markup */
export const wordmark: string = brand;
export { M, BASE };
