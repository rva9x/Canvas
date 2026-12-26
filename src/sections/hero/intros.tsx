/* Who is who at the round table (Roundtable.tsx, version d), once the clips have drawn in to the middle: everybody has
   a name plate on their outer side: over the head, or beside the two in front. It faces the visitor, whatever the table does. Whoever speaks: the plate turns dark and
   opens on what they do. Roundtable.tsx places the plates and says whose turn it is. */
import type { Vars } from '../../components/parts';
import { studioTeam } from '../../data/site';

/** what each of the crew does */
export const LINES: Record<number, string> = {
  0: 'I find your story.',
  3: 'I check the ending.',
  5: 'I write the hook.',
  1: 'I sort your clips.',
  6: 'I check every claim.',
  7: 'I pick the AI tools.',
  4: 'I plan every shot.',
  2: 'I find what’s trending.'
};
/** the order they speak in, which is the order a video goes through their rooms; they sit in it too (SEAT in Roundtable.tsx) */
export const ORDER = [0, 2, 5, 3, 4, 7, 1, 6];
export const nameOf = (who: number) => studioTeam.find(([id]) => id === who)!;

export function Who({ who }: { who: number }) {
  const [, name, tone] = nameOf(who);
  return <span className="rtWho" aria-hidden="true" data-who={who} style={{ '--tone': tone } as Vars}><b>{name}</b><em><i>{LINES[who]}</i></em></span>;
}
