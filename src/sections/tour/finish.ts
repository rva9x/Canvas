import { files, M } from '../../media';

/** Only in the local preview: the wider framing of the rooms (vista.css) and what is laid out for it. */
export const vistaPreview = import.meta.env.DEV;
if (vistaPreview) void import('./vista.css');

/** The long desk of rooms 1 to 4 is satin aluminium (Yiru, 2026-12-29: "aluminum不锈钢质感", not brushed: long streaks
 * read as "白木头", then, on polished: "稍微哑光一点。哑光铝质感"): the same photographs with the wood taken out, public/media/metal1 to 4.
 * The round table of room 0 is TableTop.tsx.
 * The room art number belongs to the photograph, not its position in the tour.
 * Both the background and the foreground table mask use room0. */
export function surfaceSrc(name: string, day: boolean) {
  if (!name.startsWith('room')) return files[(day ? 'day' : '') + name];
  return M + (name === 'room0' ? 'canyon' : 'metal') + name.slice(4) + '.webp';
}
