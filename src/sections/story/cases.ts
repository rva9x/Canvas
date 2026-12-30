/* The three clips that are taken apart on screen 3, scene by scene: the site's own ("decode viral patterns" on
   2mv.ai/services, components/DecodePanel.tsx in 2mv-landing-page), with its words. The clips are cut to 8 s; `at` is
   where a scene starts in the cut, `shown` where it starts in the whole video, which is what the card writes. */
import { M } from '../../media';

export type Scene = { at: number; shown: number; phase: string; title: [string, string] };
export type Case = { src: string; thumb: string; name: string; whole: number; title: string; hook: string; idea: string; script: string[]; tags: string[]; scenes: Scene[] };
export const LONG = 8;                                         /* seconds, all three */

const clip = (n: string) => ({ src: `${M}decoding/decoding-${n}.mp4`, thumb: `${M}decoding/decoding-${n}-thumb.webp` });
const scene = (at: number, shown: number, phase: string, a: string, b: string): Scene => ({ at, shown, phase, title: [a, b] });

/* title, hook, idea, script and tags are not on the site: written from the clips, in the manner of the canvas's card. In a hook,
   {X:…} and {Y:…} are the slots a maker fills in */
export const CASES: Case[] = [
  { ...clip('01'), name: 'Phone in a phone', whole: 18,
    title: 'A phone, inside a phone,\ninside a phone.', tags: ['droste-loop', 'beat-drop'],
    hook: '“Bro you gotta see this.” {X:A friend} runs at the lens and holds up {Y:his phone}.',
    idea: 'He runs up and shows you his phone. He is in it, holding a phone, and in that one too. Every phone goes deeper, so people stay to the end.',
    script: ['“Bro you gotta see this.”', 'Turn the phone. He is in it.', 'Go into that phone, and again.', 'End where it can start over.'],
    scenes: [
      scene(0, 0, 'Hook', 'Sudden action.', 'Stop the scroll.'),
      scene(.89, 2, 'Context', 'Visual trick.', 'Force watch time.'),
      scene(4, 9, 'Reveal', 'Hard beat drop.', 'Show the product.'),
      scene(6.67, 15, 'CTA', 'Peak satisfaction.', 'Sell the link.')
    ] },
  { ...clip('skincare'), name: 'Gold mask', whole: 39,
    title: 'Scare them first. Then hand over the recipe.', tags: ['shock-open', 'recipe'],
    hook: 'Open on {X:a gold mask}, half painted on, with {Y:a warning} as the first line.',
    idea: 'A gold mask that looks wrong at first. Then the recipe, told as a cartoon, and back to real skin for the result.',
    script: ['Paint on the gold mask.', 'Turn into a cartoon. Mix the bowl.', 'Back to real skin, mask on.', 'Ask them a question.'],
    scenes: [
      scene(0, 0, 'Scare hook', 'Golden mask.', 'Stop the scroll.'),
      scene(2, 7, 'DIY recipe', 'Cartoon transition.', 'Force watch time.'),
      scene(4, 23, 'Transform', 'Glowing skin.', 'Show the result.'),
      scene(6, 30, 'Closing', 'Double engagement.', 'Sell the action.')
    ] },
  { ...clip('pets'), name: 'Dog stamp', whole: 9,
    title: 'A joke with the dog that ends in a product.', tags: ['pet', 'asmr'],
    hook: '“yo bro who got you smiling like that?” {X:Your dog} looks up at {Y:a stamp of its own face}.',
    idea: 'The dog is the joke, the stamp is the product. It goes on paper, its prints are all over a phone case, and the real dog is back for the end.',
    script: ['“yo bro who got you smiling like that?”', 'Stamp the dog’s face on paper.', 'Show the phone case with it.', 'Cut to the real dog. Link in bio.'],
    scenes: [
      scene(0, 0, 'Meme hook', 'Meme sound.', 'Stop the scroll.'),
      scene(2.333, 3, 'Stamp demo', 'Quick action.', 'Force watch time.'),
      scene(4.333, 5, 'Merch reveal', 'Phone case reveal.', 'Show the product.'),
      scene(6.133, 7, 'Convert', 'Real dog stare.', 'Sell the link.')
    ] }
];
/** where scene n of a clip starts, and the clip's end after the last */
export const start = (film: number, n: number): number => CASES[film].scenes[n]?.at ?? LONG;
/** which scene is on at second u */
export const sceneAt = (film: number, u: number): number => CASES[film].scenes.reduce((n, s, i) => (u >= s.at - .001 ? i : n), 0);
