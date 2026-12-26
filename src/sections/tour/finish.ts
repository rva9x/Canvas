import { files, M } from '../../media';

const query = new URLSearchParams(location.search);
export const trainPreview = import.meta.env.DEV && query.get('train') === '1';
// The train study and the two-finish comparison keep their original rooms.
export const initialFinish = trainPreview || query.has('compare') ? 'oak' : 'canyon';
// Keep the previous framing available at ?vista=0 during local review.
export const vistaPreview = import.meta.env.DEV && initialFinish === 'canyon' && query.get('vista') !== '0';
if (vistaPreview) void import('./vista.css');

/** The room art number belongs to the photograph, not its position in the tour.
 * Both the background and the foreground table mask use room0. */
export function surfaceSrc(name: string, day: boolean, finish: string = initialFinish) {
  if (!name.startsWith('room')) return files[(day ? 'day' : '') + name];
  if (finish === 'canyon') return M + 'canyon' + name.slice(4) + '.webp';
  return files[(finish === 'oak' ? 'oak' : 'day') + name];
}
