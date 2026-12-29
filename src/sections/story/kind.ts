/* What is promoted: a product, an app or a person. It is the switch for the whole tour (Yiru: no paper clip and no
   silver things any more; the visitor chooses one of the three, and everything in the five rooms is about that one.
   Product: the headphones jump on to the table, the research wall scrolls headphone videos, a transition is filmed with
   them, and the edit that comes out is theirs. A person: then it is the person).
   It is chosen at the meeting table, where the three stand and go round (TablePick.tsx). The switch she first asked
   for, outside the room, she crossed out again: KindSwitch.tsx, only by the address ?switch=1.
   One value for the page, kept here: who reads it (the table, the traveller, the four rooms, the switch) is told when
   it changes, and it is also on <html data-kind> for the styles.
   The three sets are the pictures made for the product's own three cards (the headphones, the phone that shows the
   crew, the blue bird that wears the headphones) and what was made from them for the rooms: public/media/kind.
   Local preview only, like the story itself (KIND_ON). */
import { useSyncExternalStore } from 'react';
import { M } from '../../media';
import { initialFinish } from '../tour/finish';

export type Kind = 'product' | 'app' | 'person';
export const KINDS: Kind[] = ['product', 'app', 'person'];

const asked = new URLSearchParams(location.search).get('who');
/** The rooms show what is promoted (and no duck): the local preview, with the rooms it was made for. */
export const KIND_ROOMS: boolean = import.meta.env.DEV && initialFinish === 'canyon';
/** …and it can be chosen: the three on the table. ?who=0 leaves them out (then it is the product). */
export const KIND_ON: boolean = KIND_ROOMS && asked !== '0' && asked !== 'off';

const K = M + 'kind/';
/** A post on the research wall: its picture (9:16), who posted it, the caption, its tags, its views. */
export type Post = { img: string; by: string; says: string; tags: string; views: number };
export type KindSet = {
  id: Kind;
  /** its one word: under the lamp, in the sheet and on the switch */
  name: string;
  /** in a sentence: "the headphones" */
  thing: string;
  /** what the sheet's field asks for: "paste your … link" */
  link: string;
  /** the thing itself, cut out, in a square picture; it stands 86% down its picture and fills it as the engine's
      traveller does, so it can take the traveller's place as it is */
  obj: string;
  /** the same, small and cut close, for the switch */
  thumb: string;
  /** three looks of it, same size and place, for the transition that is filmed: the last one is `obj` */
  looks: [string, string, string];
  /** the finished cut on the edit room's screen: 5.8 s, three takes that begin at frames 0, 47 and 86 of 30 a second
      (the engine's marks), its first picture, and a sheet of ten stills for the strip (3 + 2 + 5, each 144 x 256) */
  film: { src: string; poster: string; strip: string; says: string; file: string };
  /** the storyboard in the script room: five pencil panels, one to a line */
  board: { img: string; says: string }[];
  /** the first take, which is struck out, and the five lines that are written instead */
  first: string;
  lines: [string, string, string, string, string];
  /** fourteen posts for the research wall; the first three are the ones that get picked */
  wall: Post[];
};

const post = (kind: Kind, rows: [by: string, says: string, tags: string, views: number][]): Post[] =>
  rows.map(([by, says, tags, views], i) => ({ img: `${K}${kind}-wall-${String(i).padStart(2, '0')}.webp`, by, says, tags, views }));
const set = (id: Kind, rest: Omit<KindSet, 'id' | 'obj' | 'thumb' | 'looks' | 'film' | 'board'> & { film: { says: string; file: string }; board: string[] }): KindSet => ({
  ...rest,
  id,
  obj: `${K}${id}-obj.webp`,
  thumb: `${K}${id}-thumb.webp`,
  looks: [`${K}${id}-obj-1.webp`, `${K}${id}-obj-2.webp`, `${K}${id}-obj.webp`],
  film: { src: `${K}${id}-film.mp4`, poster: `${K}${id}-film-poster.webp`, strip: `${K}${id}-film-strip.webp`, ...rest.film },
  board: rest.board.map((says, i) => ({ img: `${K}${id}-board-${i}.webp`, says }))
});

export const SETS: Record<Kind, KindSet> = {
  product: set('product', {
    name: 'Product', thing: 'the headphones', link: 'product',
    film: { says: 'The headphones change colour on the beat: white, then orange, then lime.', file: 'headphones.mp4' },
    board: ['The white pair, close.', 'Push in on the cushion.', 'On the beat they turn orange.', 'On the next beat, lime.', 'Pull back: the glass star.'],
    first: 'Here are our headphones.',
    lines: ['“Sound on. World off.”', 'Start on the white pair.', 'Swap colour on the beat.', 'Hold on the lime cushion.', 'Land on the glass star.'],
    wall: post('product', [
      ['volt.audio', 'new colour just dropped', '#headphones #drop', 12400000],
      ['ember.sound', 'wait for the orange', '#transition', 8700000],
      ['quiet.club', 'noise off in 3, 2, 1', '#asmr', 5300000],
      ['studio.daily', 'one take, no cuts', '#productfilm', 4100000],
      ['beat.passer', 'pass the beat', '#transition', 3600000],
      ['slow.sunday', 'morning mix, coffee first', '#coffeetok', 3200000],
      ['macro.daily', 'closer. no, closer.', '#macro', 2700000],
      ['neck.wear', 'how do you carry yours?', '#everydaycarry', 2100000],
      ['rim.light', 'backlight makes it', '#bts', 1800000],
      ['tiny.details', 'that star though', '#design', 1400000],
      ['white.noise', 'the quiet one', '#minimal', 1200000],
      ['two.takes', 'share one, keep one', '#duet', 960000],
      ['ar.tryon', 'try before you buy', '#ar', 880000],
      ['eyes.closed', 'first listen', '#reaction', 760000]
    ])
  }),
  app: set('app', {
    name: 'App', thing: 'the app', link: 'app',
    film: { says: 'A hand holds the phone at its sign-in screen, the crew says hello on the screen, and the app is back in the hand.', file: 'hello-app.mp4' },
    board: ['A phone in the hand: sign in.', 'Push in on the screen.', 'On the beat, into the app.', 'The crew says hello.', 'Pull back: the app in the hand.'],
    first: 'Here’s our app.',
    lines: ['“One tap. Six minds.”', 'Start on the sign-in.', 'Dive into the screen.', 'Let the crew say hello.', 'Land on the app in hand.'],
    wall: post('app', [
      ['hello.2mv', 'six tiny teammates', '#app #launch', 12400000],
      ['onetap.daily', 'one tap. that’s the tutorial.', '#onboarding', 8700000],
      ['screen.rec', 'wait for the wave', '#screenrecording', 5300000],
      ['forma.app', 'scroll until it spins', '#ui', 4100000],
      ['soleil.trips', 'book it from the beach', '#travelapp', 3600000],
      ['cursor.club', 'click the umbrella', '#web', 3200000],
      ['cabin.stay', 'same trip, two screens', '#responsive', 2700000],
      ['done.list', 'the most satisfying tap', '#productivity', 2100000],
      ['glass.icons', 'icons you want to touch', '#3d', 1800000],
      ['signin.flow', 'two buttons. done.', '#ux', 1400000],
      ['top.down', 'the view sells the trip', '#travel', 1200000],
      ['canvas.cut', 'plan it shot by shot', '#workflow', 960000],
      ['macro.daily', 'screen time, literally', '#macro', 880000],
      ['desk.setup', 'it starts with a ping', '#desksetup', 760000]
    ])
  }),
  person: set('person', {
    name: 'Person', thing: 'Blue', link: 'profile',
    film: { says: 'Blue, the bird in headphones, from three sides: from below, from the side, then a selfie from above.', file: 'meet-blue.mp4' },
    board: ['Blue from below, chin up.', 'Push in on the visor.', 'On the beat, the side.', 'Hold for the wink.', 'On the beat, the selfie.'],
    first: 'Here’s Blue.',
    lines: ['“Meet the toughest critic.”', 'Start low. Chin up.', 'Cut to the side on the beat.', 'Wait for the wink.', 'Land on the selfie.'],
    wall: post('person', [
      ['blue.reviews', 'meet the toughest critic', '#creator', 12400000],
      ['chin.up', 'low angle, big energy', '#pov', 8700000],
      ['one.wink', 'wait for the wink', '#fyp', 5300000],
      ['blue.reviews', 'first listen, honest take', '#review', 4100000],
      ['side.profile', 'the thinking pose', '#grwm', 3600000],
      ['selfie.cam', '0.5x or nothing', '#selfie', 3200000],
      ['slow.sunday', 'sip, then talk', '#dayinmylife', 2700000],
      ['maya.frames', 'wait for the pull back', '#reveal', 2100000],
      ['blue.reviews', 'orange is a mood', '#ootd', 1800000],
      ['cap.days', 'no script today', '#vlog', 1400000],
      ['onset.diaries', 'take 4. nobody was ready.', '#bts', 1200000],
      ['blue.reviews', 'the white pair? clean.', '#unboxing', 960000],
      ['rim.light', 'backlit and honest', '#storytime', 880000],
      ['slowmornings', 'do not disturb', '#sundayreset', 760000]
    ])
  })
};

/** The research wall's thirty places, by the room's own order (ResearchRoom.tsx): twenty stills that pass, then the ten
    that can be ticked, by the clip they stand for. The three the crew ticks (clips 2, 10, 11) are the set's first three. */
const REEL: [clip: number, post: number][] = [[2, 0], [10, 1], [11, 2], [8, 3], [9, 4], [3, 5], [12, 6], [5, 7], [7, 8], [13, 9]];
const PASS = [10, 11, 12, 13, 3, 5, 7, 9, 4, 6, 8, 10, 12, 11, 13, 4, 6, 3, 9, 7];
export const wallOf = (s: KindSet): { passing: Post[]; reel: Record<number, Post> } => ({
  passing: PASS.map(i => s.wall[i]),
  reel: Object.fromEntries(REEL.map(([clip, i]) => [clip, s.wall[i]]))
});

/* ---- the one value ---- */
/* until the visitor chooses, it is any of the three (so that what is taken unasked is not always the same) */
let now: Kind = KIND_ON ? KINDS[Math.floor(Math.random() * 3)] : 'product', own = false;
const heard = new Set<() => void>();
const show = () => { if (KIND_ROOMS) document.documentElement.dataset.kind = now; };
show();

export const kindNow = (): Kind => now;
/** the visitor has chosen it (or has gone on, and it was chosen for them): it no longer changes by itself */
export const kindOwn = (): boolean => own;
/** Changes what is promoted. by 'visitor': it is theirs from now on. 'table': the table is still showing the three in turn.
    Also tells the page when it is another one: a '2mv-kind' event on the document, with { kind, by }. (Not when it
    only becomes the visitor's own: the rooms would start over for nothing.) */
export function setKind(kind: Kind, by: 'visitor' | 'table' = 'visitor') {
  const was = now, mine = own;
  now = kind;
  if (by === 'visitor') own = true;
  if (was === now && mine === own) return;
  show();
  heard.forEach(tell => tell());
  if (was !== now) document.dispatchEvent(new CustomEvent('2mv-kind', { detail: { kind, by } }));
}
/** what was shown in turn is kept: the visitor went on without choosing */
export const keepKind = () => setKind(now);
export const onKind = (tell: () => void) => { heard.add(tell); return () => { heard.delete(tell); }; };
export const useKind = (): Kind => useSyncExternalStore(onKind, kindNow);
export const useKindOwn = (): boolean => useSyncExternalStore(onKind, kindOwn);
export const useKindSet = (): KindSet => SETS[useKind()];

/** Which room the tour shows (0 to 4), as the engine says it on the pin; -1 before it has. */
export const roomNow = (): number => { const s = document.querySelector<HTMLElement>('#tour .tourpin')?.dataset.scene; return s === undefined ? -1 : +s; };
