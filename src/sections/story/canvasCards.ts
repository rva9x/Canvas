/* What the cards of "Start from a viral template." say (CanvasCard.tsx), one for each clip of templateLibrary.
   10, 11, 12 and 13 are the four videos Yiru gave the pinned canvas, with the words they have there (demoStuff() in the
   artifact). The other six are written the same way, from the clips. Every beat has its length in seconds (`d`; together
   they are the clip) and either a spoken line (`q`) or what happens (`w`). In a hook, {X:…} and {Y:…} are the slots a
   maker fills in. `topic` stands large on the video, in the words and the small letters of the site's first screen (body
   care, cuisine, wellness …): what the clip is about, one word for each. `title` and `tags` are the canvas's; the cards on the page do not show them now, to be calmer.
   PLACEHOLDER: `got` (how often the video was downloaded) and `inUse` (how many people use the template) are made up, in
   step with the view counts of templateLibrary, which are samples too. Put in the real numbers before this goes live. */

export type Beat = { n: string; d: number; w?: string; q?: string };
export type CanvasTemplate = { topic: string; title: string; tags: string[]; idea: string; hook: string; beats: Beat[]; got: number; inUse: number };

export const canvasTemplates: Record<number, CanvasTemplate> = {
  2: {
    topic: 'beauty', title: 'Face over the city · every zoom, a new look', tags: ['zoom', 'transition'], got: 48200, inUse: 3140,
    idea: 'One figure on a football pitch, seen from the sky. The camera drops until her face fills the city, climbs out again, and each time it comes back she wears something else.',
    hook: 'Start far above {X:a place everyone knows}, then fall until {Y:one face} fills the frame.',
    beats: [
      { n: 'Hook', d: 2, w: 'A dot on a pitch turns into a face as big as the city.' },
      { n: 'Zoom and swap', d: 10, w: 'Out, in, and a new look every time.' },
      { n: 'Loop', d: 2, w: 'Back on the first look, so it can start over.' }
    ]
  },
  10: {
    topic: 'pet care', title: 'Golden retriever · a run through the flowers', tags: ['pet', 'one-take'], got: 31500, inUse: 2260,
    idea: 'One shot, no words. A golden retriever shows up far off in a field of orange flowers, runs straight at the camera and stops close, a flower in its mouth.',
    hook: 'No line. The dog is a small shape in the flowers, then it starts to run at the lens.',
    beats: [
      { n: 'Hook', d: 3, w: 'A small shape, far off in the flowers.' },
      { n: 'Run-in', d: 5, w: 'It runs straight at the camera.' },
      { n: 'Close-up', d: 4, w: 'It stops close, a flower in its mouth.' }
    ]
  },
  11: {
    topic: 'shopping', title: 'SNOCKS × SEINZ · filmed from inside the trolley', tags: ['pov', 'product'], got: 19800, inUse: 1480,
    idea: 'The camera sits in a shopping trolley and looks up. A man walks up the aisle and drops box after box in until the trolley is full, then the two brand names close it.',
    hook: 'No line. An empty trolley seen from inside, and someone walking toward it.',
    beats: [
      { n: 'Hook', d: 2, w: 'An empty trolley, seen from inside.' },
      { n: 'Fill the trolley', d: 7, w: 'Box after box, until it is full.' },
      { n: 'End card', d: 2, w: 'The two brand names close it.' }
    ]
  },
  9: {
    topic: 'music', title: 'Headphones · the beat goes from hand to hand', tags: ['transition', 'music'], got: 16400, inUse: 1190,
    idea: 'Two friends, one pair of headphones, one fixed fish-eye camera. Whoever wears them has the beat; the next move hands them on.',
    hook: 'A {X:playlist} floats in front of the lens. Someone reaches in and presses {Y:play}.',
    beats: [
      { n: 'Hook', d: 2, w: 'A hand presses play on a floating playlist.' },
      { n: 'Headphones on', d: 3, w: 'The beat starts with whoever wears them.' },
      { n: 'Pass it on', d: 6, w: 'Every move hands them to the other one.' },
      { n: 'Logo', d: 2, w: 'The name lands on the last beat.' }
    ]
  },
  12: {
    topic: 'cuisine', title: 'Chef-made meals · stop-motion hands', tags: ['stop-motion', 'food'], got: 12100, inUse: 940,
    idea: 'Top-down on a plain grey table. Two hands wait at the bottom of the frame and one meal box after another slides in between them, each a different dish.',
    hook: 'No line. Two open hands on an empty table, and the first box lands between them.',
    beats: [
      { n: 'Hook', d: 3, w: 'Two open hands on an empty table.' },
      { n: 'Dish after dish', d: 17, w: 'One box slides in after another.' },
      { n: 'Close', d: 3, w: 'The last box stays in the hands.' }
    ]
  },
  13: {
    topic: 'wellness', title: 'Qurist · from a bad day at the desk to the bottle', tags: ['problem-solution', 'text-on-screen'], got: 9600, inUse: 780,
    idea: 'Dark, close shots of a man overworking at his desk: phone, screen, a hand over his face. Then one line about stress at work, then the two bottles.',
    hook: 'No line. Seen from above, a man alone at a desk at night, reaching for his phone.',
    beats: [
      { n: 'Hook', d: 4, w: 'A man alone at a desk at night.' },
      { n: 'The bad day', d: 8, w: 'Phone, screen, a hand over his face.' },
      { n: 'The number', d: 4, q: 'Over 60% of working individuals complain of work stress.' },
      { n: 'Product', d: 4, q: 'Stress less, live more.' }
    ]
  },
  7: {
    topic: 'fitness', title: 'Race day · too close to see the race', tags: ['sport', 'close-up'], got: 6900, inUse: 520,
    idea: 'A runner trains alone and the camera stays closer than it should: fabric, breath, eyes. The wide shot and the name only come at the very end.',
    hook: 'Open on {X:an empty lane}, then cut so close to {Y:the kit} that nobody can tell what it is.',
    beats: [
      { n: 'Hook', d: 5, w: 'An empty lane, then red fabric, too close.' },
      { n: 'On the marks', d: 7, w: 'Hands down, first steps.' },
      { n: 'Breath', d: 8, w: 'Only her face: breath, sweat, eyes.' },
      { n: 'Again', d: 13, w: 'Up the stands, a look at the watch, again.' },
      { n: 'Sign-off', d: 4, w: 'The words, then the logo on black.' }
    ]
  },
  3: {
    topic: 'footwear', title: 'On set · the chair, the slate, one line', tags: ['talking-head', 'on-set'], got: 5200, inUse: 410,
    idea: 'It looks like the moment before an interview: she sits down, holds up the slate, says one line that seems to be about shoes, and laughs once it is over.',
    hook: 'Let the viewer see {X:the set} before the video starts, then clap {Y:the slate}.',
    beats: [
      { n: 'Hook', d: 4, w: 'She walks in and takes the chair.' },
      { n: 'Slate', d: 3, w: 'Scene 5, take 4.' },
      { n: 'The line', d: 6, q: 'The more shoes you have, the slower they bore you, and we’re not talking about shoes.' },
      { n: 'The shoes', d: 3, w: 'And there they are, close up.' },
      { n: 'The laugh', d: 2, w: 'It ends when she breaks.' }
    ]
  },
  8: {
    topic: 'fashion', title: 'about:blank · who is behind the paper', tags: ['portrait', 'slow-push'], got: 8200, inUse: 610,
    idea: 'One room, one chair, one slow push in. A newspaper hides the face and takes its time. When it drops there is a blue cap, a sip of a drink, and only then the name.',
    hook: 'Hide {X:the face} behind {Y:a newspaper} and let people wait for it to drop.',
    beats: [
      { n: 'Hook', d: 6, w: 'A newspaper where the face should be.' },
      { n: 'The drop', d: 3, w: 'The paper folds. A blue cap, a tie.' },
      { n: 'The drink', d: 5, w: 'One slow sip, and nothing else.' },
      { n: 'Lean back', d: 4, w: 'Head back, eyes on the ceiling.' },
      { n: 'The name', d: 4, w: 'about:blank, then the logo on black.' }
    ]
  },
  5: {
    topic: 'branding', title: 'Coming soon · one word on every page', tags: ['launch', 'text-on-screen'], got: 3900, inUse: 300,
    idea: 'A hand holds a stack of paper in front of a steel wall. One word a sheet, and a sheet drops for every word, until the sentence is over and the hand is empty.',
    hook: 'Hold up a sheet that says {X:one word}, then drop it to show {Y:the next one}.',
    beats: [
      { n: 'Hook', d: 1, w: '“Something”, on a sheet of paper.' },
      { n: 'Page by page', d: 2, w: 'A sheet drops for every word.' },
      { n: 'Last page', d: 1, w: '“Soon” drops too. The hand is empty.' }
    ]
  }
};

/** the colours of the beats, in their order (BDC in the artifact) */
export const BEAT_COLOURS = ['#6b8e23', '#2f9fc0', '#7477ee', '#e0862a', '#e23e86'];
