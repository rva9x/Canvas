/* The clips in the window of the breakdown card (Decode.tsx) follow one another as in a feed, and go round: the next one
   comes up from below and lies down over the one before it, which sinks back; the other way the upper one slides off again.
   This says where they are, and lets a hand move them:
   dragged with the mouse, swiped with a finger, or turned with the wheel, a clip at a time.
   The page is never held for long: a wheel or a finger that goes on past the last clip, or back past the first, is the
   page's own again, and so is every movement that began outside the window. */
const TIGHT = 17, SOFT = 7;                                    /* how fast it comes to rest: a turn, and the little lift that shows there is more */
const REST = 200;                                              /* ms without a wheel event: the next one is a new movement (as in Stops.tsx) */
const mod = (v: number, n: number) => ((v % n) + n) % n;

export class Reel {
  pos = 0; goal = 0; held = false;
  private v = 0; private w = TIGHT; private known = false; private id = 0; private last = 0;
  /** rest: called when it has come to a stop */
  constructor(private slots: HTMLElement[], private calm: boolean, private rest: () => void) { this.place(); }
  get film() { return mod(this.goal, this.slots.length); }
  /** up (1) or down (-1) by so many clips, at the speed it already has */
  go(by: number) { this.goal += by; this.w = TIGHT; if (this.calm) this.jump(this.film); else this.run(); }
  jump(film: number) { this.stop(); this.pos = this.goal = film; this.place(); this.rest(); }
  /** the clip lifts a little, shows the next one under it, and falls back; not for a hand that has moved it already */
  lift() { if (this.known || this.held || this.id || this.calm) return; this.w = SOFT; this.v = .15 * Math.E * SOFT; this.run(); }
  hold(pos: number) { this.stop(); this.held = this.known = true; this.pos = pos; this.place(); }
  /** let go at a speed (clips a second): which way it goes on, 0 if it falls back */
  drop(speed: number) { this.held = false; this.v = speed; const far = this.pos - this.goal + speed * .2; return Math.abs(far) > .3 ? Math.sign(far) : 0; }
  stop() { cancelAnimationFrame(this.id); this.id = 0; this.v = 0; }

  private run() { if (!this.id) { this.last = performance.now(); this.id = requestAnimationFrame(this.step); } }
  private step = (now: number) => {
    const dt = Math.min(.05, Math.max(0, now - this.last) / 1000), x = this.pos - this.goal, k = this.v + this.w * x, e = Math.exp(-this.w * dt);
    this.last = now; this.pos = this.goal + (x + k * dt) * e; this.v = (this.v - this.w * k * dt) * e;
    if (Math.abs(this.pos - this.goal) < .001 && Math.abs(this.v) < .02) { this.jump(this.film); return; }
    this.place(); this.id = requestAnimationFrame(this.step);
  };
  private place() {
    const n = this.slots.length;
    this.slots.forEach((s, i) => {
      const d = mod(i - this.pos + n / 2, n) - n / 2;          /* the shorter way round */
      s.style.visibility = Math.abs(d) < 1 ? 'visible' : 'hidden';
      const back = Math.max(0, Math.min(1, -d));               /* how far it lies under the next one */
      s.style.zIndex = String(Math.round(d * 10) + 20);
      s.style.transform = back ? `translate3d(0,${(back * -16).toFixed(3)}%,0) scale(${(1 - back * .1).toFixed(4)})` : `translate3d(0,${(d * 100).toFixed(3)}%,0)`;
      s.style.setProperty('--back', back.toFixed(3));
    });
  }
  /** the clips have come on the page */
  show() { this.place(); }
}

/** Puts the reel in the visitor's hand. deal: go on by so many clips. hold: a hand has them, or has let go. */
export function handle(win: HTMLElement, reel: Reel, deal: (by: number) => void, hold: (on: boolean) => void) {
  const ac = new AbortController(), on = { signal: ac.signal }, n = win.querySelectorAll('.dcSlot').length;
  /* the wheel and the finger only take the clips when the whole window is in sight, and there is a clip that way */
  const takes = (by: number) => { const r = win.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && reel.film + by >= 0 && reel.film + by < n; };

  /* the wheel. A trackpad runs on by itself after the fingers have left it: one movement is one clip, however long it runs.
     Running on it only grows weaker; twice in a row stronger again, and the hand has pushed anew (low: the weakest so far). On a busy
     page the rest of it may come late: what is weaker than the last still belongs to it */
  let seen = 0, was = 0, mine = false, fresh = false, sum = 0, low = 0, ups = 0, turned = 0;
  document.addEventListener('wheel', e => {
    const gap = e.timeStamp - seen, size = Math.abs(e.deltaY), late = mine && gap < 600 && size < was;
    if (gap > REST && !late) { fresh = win.contains(e.target as Node); mine = false; }
    seen = e.timeStamp; was = size;
  }, { ...on, capture: true, passive: true });
  win.addEventListener('wheel', e => {
    if (e.ctrlKey) return;
    const d = e.deltaY * (e.deltaMode ? 16 : 1), by = Math.sign(d), size = Math.abs(d);
    if (mine && turned) {
      low = e.timeStamp - turned < 420 ? size : Math.min(low, size); ups = size > low * 1.8 + 3 ? ups + 1 : 0;
      if (ups > 1) fresh = true;
    }
    if (fresh && by) { fresh = false; sum = turned = ups = 0; mine = size > Math.abs(e.deltaX) && takes(by); }
    if (!mine) return;
    if (e.cancelable) e.preventDefault();
    sum += d;
    if (!turned && Math.abs(sum) > 8) { turned = e.timeStamp; if (takes(Math.sign(sum))) deal(Math.sign(sum)); }
  }, { ...on, passive: false });

  /* the hand: the clip is where it is, and let go it runs on or falls back */
  let y0 = 0, from = 0, y = 0, at = 0, speed = 0, h = 1;       /* h: so many pixels are a clip */
  const grab = (to: number, t: number) => { h = win.offsetHeight; y0 = y = to; at = t; speed = 0; from = reel.pos; };
  const pull = (to: number, t: number) => {
    if (t > at) { speed = speed * .4 + (y - to) / h / (t - at) * 600; y = to; at = t; }
    if (!reel.held) hold(true);
    reel.hold(Math.max(reel.goal - 1, Math.min(reel.goal + 1, from + (y0 - to) / h)));
  };
  const let0 = (t: number) => { if (!reel.held) return; hold(false); const by = reel.drop(t - at > 90 ? 0 : speed); if (by) deal(by); else reel.go(0); };

  let x1 = 0, y1 = 0, finger: boolean | null = false;
  win.addEventListener('touchstart', e => { finger = e.touches.length === 1 ? null : false; x1 = e.touches[0].clientX; y1 = e.touches[0].clientY; if (reel.held) let0(e.timeStamp); }, { ...on, passive: true });
  win.addEventListener('touchmove', e => {
    if (finger === false) return;
    const p = e.touches[0], dx = p.clientX - x1, dy = p.clientY - y1;
    if (finger === null) {
      if (!dx && !dy) return;
      finger = e.cancelable && Math.abs(dy) > Math.abs(dx) && takes(-Math.sign(dy));
      if (!finger) return;
      grab(p.clientY, e.timeStamp);
    }
    if (e.cancelable) e.preventDefault();
    pull(p.clientY, e.timeStamp);
  }, { ...on, passive: false });
  const lift = (e: Event) => { if (finger) { finger = false; let0(e.timeStamp); } };
  win.addEventListener('touchend', lift, on); win.addEventListener('touchcancel', lift, on);

  let down = false, moved = false;
  win.addEventListener('pointerdown', e => {
    moved = false;
    if (e.pointerType === 'touch' || e.button) return;
    down = true; grab(e.clientY, e.timeStamp);
  }, on);
  win.addEventListener('pointermove', e => {
    if (!down || (!moved && Math.abs(e.clientY - y0) < 5)) return;
    if (!moved) { moved = true; win.setPointerCapture(e.pointerId); grab(e.clientY, e.timeStamp); win.dataset.drag = '1'; }
    pull(e.clientY, e.timeStamp);
  }, on);
  const up = (e: PointerEvent) => { if (!down) return; down = false; delete win.dataset.drag; let0(e.timeStamp); };
  win.addEventListener('pointerup', up, on); win.addEventListener('pointercancel', up, on); win.addEventListener('lostpointercapture', up, on);
  win.addEventListener('dragstart', e => e.preventDefault(), on);
  win.addEventListener('click', e => { if (moved) { moved = false; e.stopPropagation(); } }, { ...on, capture: true });   /* a drag is not a press on a key */
  return () => { ac.abort(); delete win.dataset.drag; if (reel.held) { hold(false); reel.drop(0); reel.go(0); } };
}
