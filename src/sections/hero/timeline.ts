/* Small tools for a scene that is a function of time: give a second, get a place. */
type Ease = (u: number) => number;
export type Row = [t: number, value: number, ease?: Ease];

export const smooth: Ease = u => u * u * (3 - 2 * u);
export const fall: Ease = u => u * u * u;                                     /* starts slow, arrives at speed */
export const brake: Ease = u => 1 - (1 - u) ** 3;                              /* starts at speed, arrives slow */
export const back: Ease = u => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2;    /* goes a little too far, then settles */

/** The value at second `t` of a list of [second, value, how it gets there]. */
export function track(t: number, ...rows: Row[]) {
  if (t <= rows[0][0]) return rows[0][1];
  for (let i = 1; i < rows.length; i++) {
    if (t >= rows[i][0]) continue;
    const [a, from] = rows[i - 1], [b, to, ease = smooth] = rows[i];
    return from + (to - from) * ease((t - a) / (b - a));
  }
  return rows[rows.length - 1][1];
}

/** A knock at second `at` that dies away: how far, how fast it swings, how fast it settles. */
export const knock = (t: number, at: number, size: number, speed = 26, settle = 7) =>
  t < at ? 0 : size * Math.exp(-settle * (t - at)) * Math.sin(speed * (t - at));

/** One hop: how high it is (0–1) and how squashed (below 0 squashed, above 0 stretched). */
export function hop(t: number, at: number, long = .62): [up: number, stretch: number] {
  const u = (t - at) / long;
  if (u <= 0 || u >= 1.35) return [0, 0];
  if (u < .2) return [0, -.13 * Math.sin(u / .2 * Math.PI / 2)];
  if (u < .9) { const f = (u - .2) / .7; return [4 * f * (1 - f), .07 * Math.sin(f * Math.PI)]; }
  return [0, -.1 * Math.sin((u - .9) / .45 * Math.PI)];
}
