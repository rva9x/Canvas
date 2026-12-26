/* What the five rooms say in the new story, by what the page says now. The rooms themselves stay as they are.
   The angle is the positioning document's three pillars: built to go viral (rooms 2 and 3), fully automatic
   (rooms 1 and 4), the first with the whole chain (room 5). The engine writes the old words; Story.tsx turns them
   into these while the new story is shown, and back when it is not. */
export const ROOM_WORDS: Record<string, string> = {
  /* 1 · brainstorm */
  'Tell us what you sell.': 'One click. We’ll handle the rest.',
  'Some templates also need a few product photos or clips.': 'Tell us what you’re promoting.',
  'Paste your product link': 'Paste your product here',
  /* 2 · research: "Start from a proven hit." stays */
  '2mv finds viral templates in your niche and adapts them to your product.': 'Every video starts from a real hit that’s trending now, not from a blank prompt.',
  '2mv found three viral templates that save the surprise for the last shot.': 'Three hits, one pattern: they save the surprise for the last shot.',
  /* 3 · script: "A hook in the first two seconds." stays */
  '2mv turns the idea into a script that gives viewers a reason to stay until the end.': 'Written for views, followers and sales, not just to look good.',
  'Here’s a rubber duck.': 'Here’s our product.',
  /* 4 · film: "Every shot, ready to go." stays */
  '2mv plans the camera moves and generates each shot for you.': 'You never write a prompt. The crew plans and makes every shot.',
  /* 5 · edit */
  'The final cut.': 'From one link to the final cut.',
  '2mv cuts to the beat, adds captions and checks the final video before you post.': 'The first AI agent team for organic viral video.',
  'watch premiere': 'see it on the canvas'
};

/** what each of the crew says at the table, by who they are: the same thoughts without the duck */
export const CREW_LINES: Record<number, string> = {
  6: 'Let me check that claim.',
  1: 'I’ve got the right clips.',
  0: 'What’s the story here?',
  5: 'Two seconds. One hook.',
  4: 'Keep the best part out of frame.'
};
