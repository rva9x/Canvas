import { M } from '../../media';

// One revolution in 120 views, packed in 12 columns. Keep the still until
// the turntable has loaded and the clip is standing on the Film pedestal.
export function createClipTurn(traveler: HTMLElement) {
  const views = new Image();
  let ctx: CanvasRenderingContext2D | null = null;
  let still: HTMLImageElement | null = null;
  let elapsed = 0, last = 0, drawn = -1;

  return (now: number, distance: number) => {
    if (distance >= .85) {
      if (drawn >= 0 && ctx && still) {
        ctx.canvas.hidden = true;
        still.style.opacity = '';
        drawn = -1;
        elapsed = 0;
      }
      return;
    }
    if (!ctx || !still) {
      const canvas = traveler.querySelector<HTMLCanvasElement>('.stYours canvas');
      still = traveler.querySelector<HTMLImageElement>('.stYours img');
      if (!canvas || !still || !canvas.parentElement?.offsetWidth) return;
      ctx = canvas.getContext('2d');
      if (!ctx) return;
      views.src = M + 'clip-turn.webp';
    }
    if (!views.complete || !views.naturalWidth || (distance && drawn < 0)) return;

    // Pause at the front between turns. On departure, return by the short
    // arc while airborne, before the portrait video takes over at .88.
    if (!distance && drawn >= 0) elapsed = (elapsed + Math.min(now - last, .1)) % 4.5;
    last = now;
    const phase = Math.min(1, elapsed / 4);
    const turn = phase - .08 * Math.sin(phase * Math.PI * 2);
    const flight = distance / .85;
    const face = turn + (Math.round(turn) - turn) * flight * flight * (3 - 2 * flight);
    const index = Math.round(face * 120) % 120;
    if (index === drawn) return;

    const { width, height } = ctx.canvas;
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(views, index % 12 * width, Math.floor(index / 12) * height,
      width, height, 0, 0, width, height);
    if (drawn < 0) {
      still.style.opacity = '0';
      ctx.canvas.hidden = false;
    }
    drawn = index;
  };
}
