/* The running scroll engine, for the few components that have to ask it for something
   (the first screen's link field opens the canvas demo through it). Set by App once the page is drawn. */
export type Site = {
  /** stops the engine: its loop, its listeners */
  stop(): void;
  /** opens the canvas demo. `show` = with the finished film; `ref` = what to put on the board (a product link, a template) */
  openCanvas(show: boolean, ref?: { kind: string; [key: string]: unknown } | null): void;
};
export const engine: { current: Site | null } = { current: null };
