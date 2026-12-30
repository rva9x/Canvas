/* Lime assets share a Kind across the table, research roll, storyboard, filming and final edit.
   Keep the existing IDs and switch behaviour. Research previews are local excerpts of the credited posts. */
import { useSyncExternalStore } from 'react';
import { M } from '../../media';

export type Kind = 'product' | 'app' | 'person';
export const KINDS: Kind[] = ['product', 'app', 'person'];

/** The rooms show what is promoted (and no duck): only in the local preview. */
export const KIND_ROOMS: boolean = import.meta.env.DEV;

const K = M + 'kind/lime/';
/** Engagement is a snapshot of the original post. A dash means no count was shown. */
export type Post = {
  img: string; src: string; original: string; by: string; says: string; tags: string;
  stats: [likes: string, comments: string, shares: string];
};
export type KindSet = {
  id: Kind;
  /** its category: beside the picture on the table and on the Dock */
  name: string;
  /** in a sentence: "the milky essence" */
  thing: string;
  /** what the sheet's field asks for: "paste your … link" */
  link: string;
  /** the thing itself, cut out, in a square picture; it stands 86% down its picture and fills it as the engine's
      traveller does, so it can take the traveller's place as it is */
  obj: string;
  /** the same, small and cut close, for the Dock (KindDock.tsx) */
  thumb: string;
  /** three looks of it, same size and place, for the transition that is filmed: the last one is `obj` */
  looks: [string, string, string];
  /** the finished cut on the edit room's screen: 5.8 s, three takes that begin at frames 0, 47 and 86 of 30 a second
      (paperclip-cut.css divides the strip there), its first picture, and a sheet of ten stills for the strip (3 + 2 + 5, each 144 x 256) */
  film: { src: string; poster: string; strip: string; says: string; file: string };
  /** the storyboard in the script room: five pencil panels, one to a line */
  board: { img: string; says: string }[];
  /** the first take, which is struck out, and the five lines that are written instead */
  first: string;
  lines: [string, string, string, string, string];
  /** ten excerpts for the research wall; the first three are the ones that get picked */
  wall: Post[];
};

type Source = [author: string, id: string, start: number, caption: string, tags: string, stats: Post['stats']];
const posts = (rows: Source[]): Post[] => rows.map(([by, id, start, says, tags, stats]) => {
  // Local-only TikTok excerpts stay outside public so Vite never copies them to the production build.
  const file = `${import.meta.env.BASE_URL}research-local/${id}-${Math.round(start * 100)}`;
  return {
    by, says, tags, stats, img: file + '.jpg', src: file + '.mp4',
    original: `https://www.tiktok.com/@${by}/video/${id}`
  };
});
const assetName: Record<Kind, string> = { product: 'milk', app: 'app', person: 'person' };
const set = (id: Kind, rest: Omit<KindSet, 'id' | 'obj' | 'thumb' | 'looks' | 'film' | 'board'> & { film: { says: string; file: string }; board: string[] }): KindSet => ({
  ...rest,
  id,
  obj: `${K}${assetName[id]}-obj.webp`,
  thumb: `${K}${assetName[id]}-thumb.webp`,
  looks: [`${K}${assetName[id]}-obj-1.webp`, `${K}${assetName[id]}-obj-2.webp`, `${K}${assetName[id]}-obj.webp`],
  film: { src: `${K}${assetName[id]}-film.mp4`, poster: `${K}${assetName[id]}-film-poster.webp`, strip: `${K}${assetName[id]}-film-strip.webp`, ...rest.film },
  board: rest.board.map((says, i) => ({ img: `${K}${assetName[id]}-board-${i}.webp`, says }))
});

export const SETS: Record<Kind, KindSet> = {
  product: set('product', {
    name: 'Physical Product', thing: 'the milky essence', link: 'physical product',
    film: { says: 'A drop of milky essence falls from an upturned bottle. A small splash sends ripples around the upright bottle.', file: 'glazing-milk.mp4' },
    board: ['Tilt the open bottle.', 'A drop clings to the opening.', 'A crown of milk rises.', 'Ripples spread around the base.', 'Hold on the full bottle.'],
    first: 'Here’s my milky essence.',
    lines: ['“One drop.”', 'Follow it down from the bottle.', '“One ripple.”', 'Pull back to reveal the bottle.', '“A milky finish.”'],
    wall: posts([
      ['sabriena_abrre', '7472494805667302686', 30.55, 'Glazing milk, first try', '#skincare', ['3296', '41', '23']],
      ['liahyoo', '7577426056827751711', 10.8, 'A drop on the hand', '#texture', ['341', '12', '9']],
      ['zhilabeauty', '7660474207964237078', 53.1, 'Two milky toners', '#skinprep', ['13.4K', '70', '251']],
      ['anewlife_kamila', '7716173981946023207', 10.65, 'Toner before makeup', '#milkytoner', ['5', '1', '1']],
      ['liahyoo', '7577426056827751711', 35.65, 'Pressing in the milk', '#routine', ['341', '12', '9']],
      ['zhilabeauty', '7660474207964237078', 65.65, 'From toner to essence', '#essence', ['13.4K', '70', '251']],
      ['sabriena_abrre', '7472494805667302686', 10.95, 'A quick texture check', '#firstlook', ['3296', '41', '23']],
      ['liahyoo', '7577426056827751711', 3.6, 'A toner lineup', '#review', ['341', '12', '9']],
      ['zhilabeauty', '7660474207964237078', 85.6, 'Under the eyes', '#skincare', ['13.4K', '70', '251']],
      ['liahyoo', '7577426056827751711', 45.35, 'The finish up close', '#glow', ['341', '12', '9']],
    ])
  }),
  app: set('app', {
    name: 'Digital Product', thing: 'the home screen', link: 'digital product',
    film: { says: 'Nine app icons lift in sequence. A face with lime eyes pops out of the center, then the icons whirl back into place.', file: 'home-screen.mp4' },
    board: ['A tilted home screen.', 'The icons lift in a wave.', 'Zoom in on the lime eyes.', 'The grid spins apart.', 'Nine icons settle into place.'],
    first: 'Here’s our app.',
    lines: ['“See that face?”', 'Start on the home screen.', 'Pop the center icon out.', 'Spin the others around it.', 'Snap back to the grid.'],
    wall: posts([
      ['iscreen_widget', '7555419170360397087', 0, 'A custom Control Center', '#iOS', ['11K', '128', '389']],
      ['livcharetteisagamer', '7652053506693664030', 0.4, 'An iPhone shortcut', '#productivity', ['2006', '29', '76']],
      ['yorrriiick', '7596751886204620065', 1.45, 'Free apps to try', '#apps', ['2987', '31', '91']],
      ['_chrisasante', '7671270715185745159', 16.6, 'Picture in picture', '#Mac', ['3260', '23', '81']],
      ['stephencirstea', '7330982979965029665', 32.5, 'Two screens, two wallpapers', '#iPhone', ['758', '17', '107']],
      ['alliekmiller', '7580808236132011277', 0.5, 'Building an app in minutes', '#nocode', ['43', '2', '3']],
      ['iscanner_app', '7622789338081807624', 12.5, 'Scan a document on the go', '#scanner', ['4', '0', '–']],
      ['stephencirstea', '7330982979965029665', 11.6, 'Choosing a lock screen', '#wallpaper', ['758', '17', '107']],
      ['_chrisasante', '7671270715185745159', 0, 'A Mac shortcut worth knowing', '#techtips', ['3260', '23', '81']],
      ['iscreen_widget', '7555419170360397087', 12.1, 'Making a custom layout', '#widgets', ['11K', '128', '389']],
    ])
  }),
  person: set('person', {
    name: 'Personal Branding', thing: 'the creator', link: 'profile',
    film: { says: 'The creator turns, slides her silver shades up, then lowers them for one last side-eye at the camera.', file: 'one-photo.mp4' },
    board: ['Chin up, shades low.', 'A sideways glance.', 'Shades cover her eyes.', 'The glasses slide down.', 'One last look.'],
    first: 'Here’s the creator.',
    lines: ['“No photos.”', 'Catch the side-eye.', 'Slide the shades up.', 'Cut wide as they drop.', 'Hold for one photo.'],
    wall: posts([
      ['personalbrandaccelerator', '7498757059203075359', 3.5, 'How a creator found her format', '#creators', ['129', '7', '9']],
      ['jun_yuh', '7699559930596019469', 0.38, 'One shot, four setups', '#filming', ['2825', '62', '236']],
      ['askvinh', '7562885206701608212', 0, 'Speaking to the camera', '#creator', ['2530', '32', '145']],
      ['kimjayde0', '7594137163445456146', 0.4, 'Finding your niche', '#branding', ['93', '4', '2']],
      ['lecreativecontent', '7613339763554209032', 20.8, 'A link inside a video', '#editing', ['63', '2', '36']],
      ['nikki.neisler', '7591743526333877559', 1.2, 'Making things for yourself', '#creative', ['104', '2', '–']],
      ['askvinh', '7562885206701608212', 49, 'Sharing what you know', '#storytelling', ['2530', '32', '145']],
      ['kimjayde0', '7594137163445456146', 18, 'From talks to collaborations', '#personalbrand', ['93', '4', '2']],
      ['personalbrandaccelerator', '7498757059203075359', 68.5, 'A series viewers remember', '#content', ['129', '7', '9']],
      ['lecreativecontent', '7613339763554209032', 0.35, 'Connecting a series', '#creatortips', ['63', '2', '36']],
    ])
  })
};

/** The research wall's thirty places, by the room's own order (ResearchRoom.tsx): twenty stills that pass, then the ten
    that can be ticked, by the clip they stand for. The three the crew ticks (clips 2, 10, 11) are the set's first three. */
const REEL: [clip: number, post: number][] = [[2, 0], [10, 1], [11, 2], [8, 3], [9, 4], [3, 5], [12, 6], [5, 7], [7, 8], [13, 9]];
// Each pass cues another moment, so scrolling never repeats identical adjacent covers.
const PASS = [0, 2, 4, 3, 1, 7, 9, 5, 6, 8, 1, 3, 0, 4, 2, 6, 8, 7, 9, 5];
export const wallOf = (s: KindSet): { passing: Post[]; reel: Record<number, Post> } => ({
  passing: PASS.map((i, slot) => ({ ...s.wall[i], img: s.wall[i].img.replace('.jpg', slot < 10 ? '-b.webp' : '-c.webp') })),
  reel: Object.fromEntries(REEL.map(([clip, i]) => [clip, s.wall[i]]))
});

/* ---- the one value ---- */
/* until the visitor chooses, it is any of the three (so that what is taken unasked is not always the same) */
let now: Kind = KIND_ROOMS ? KINDS[Math.floor(Math.random() * 3)] : 'product', own = false;
/* what the rooms after the table show. The table shows the three in turn, every second another one, and forty clips and pictures would be exchanged
   each time in rooms that nobody sees: they follow once somebody has chosen, or the table rests (roomsFollow) */
let shown = now;
const heard = new Set<() => void>();

export const kindNow = (): Kind => now;
/** the same as the rooms after the table have it */
export const kindShown = (): Kind => shown;
/** the visitor has chosen it (or has gone on, and it was chosen for them): it no longer changes by itself */
export const kindOwn = (): boolean => own;
/** Changes what is promoted. by 'visitor': it is theirs from now on. 'table': the table is still showing the three in turn.
    Also tells the page when the rooms have another one: a '2mv-kind' event on the document. (Not when it only becomes the
    visitor's own: the rooms would start over for nothing.) */
export function setKind(kind: Kind, by: 'visitor' | 'table' = 'visitor') {
  const was = now, mine = own, before = shown;
  now = kind;
  if (by === 'visitor') { own = true; shown = now; }
  if (was === now && mine === own && before === shown) return;
  heard.forEach(tell => tell());
  if (before !== shown) document.dispatchEvent(new CustomEvent('2mv-kind'));
}
/** the rooms take what the table shows now */
export const roomsFollow = () => { if (shown === now) return; shown = now; heard.forEach(tell => tell()); document.dispatchEvent(new CustomEvent('2mv-kind')); };
/** what was shown in turn is kept: the visitor went on without choosing */
export const keepKind = () => setKind(now);
export const onKind = (tell: () => void) => { heard.add(tell); return () => { heard.delete(tell); }; };
export const useKind = (): Kind => useSyncExternalStore(onKind, kindNow);
export const useKindOwn = (): boolean => useSyncExternalStore(onKind, kindOwn);
/** for the rooms after the table, and the cut that leaves them */
export const useKindSet = (): KindSet => SETS[useSyncExternalStore(onKind, kindShown)];

/** Which room the tour shows (0 to 4), as the engine says it on the pin; -1 before it has. */
export const roomNow = (): number => { const s = document.querySelector<HTMLElement>('#tour .tourpin')?.dataset.scene; return s === undefined ? -1 : +s; };
