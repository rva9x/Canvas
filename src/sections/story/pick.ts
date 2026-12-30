/* The door of the first room: whoever goes on without having chosen one of the three on the table is held once (TablePick.tsx).
   Stops.tsx asks here with every push that would leave the room downwards. */
let guard: (() => boolean) | null = null;
/** The table says whether the page may go on to the next room. */
export const guardRoom = (ask: () => boolean) => { guard = ask; return () => { if (guard === ask) guard = null; }; };
/** false: the push is spent on the table. */
export const mayLeave = () => !guard || guard();
