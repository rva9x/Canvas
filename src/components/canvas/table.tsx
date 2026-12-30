/* What the canvas draws round the team's table in "your video, shot by shot.": its flat round table, the names,
   a thought bubble that reads the shot being played, and the run round the rim (styled in public/styles/merge.css).
   The page's own table, shot list and film are still moved into the board by the scroll engine. */
import { useEffect, type RefObject } from 'react';
import { tableNames } from '../../data/site';
import type { Vars } from '../parts';

const RIM = 'M 720 358 A 372 148 0 1 1 719.9 358';

export const Desk = () => (
  <div className="mvDesk" aria-hidden="true">
    <svg viewBox="0 0 1440 1050">
      <ellipse className="side" cx="720" cy="556" rx="418" ry="176" />
      <ellipse className="top" cx="720" cy="506" rx="418" ry="176" />
      <path className="ring" d={RIM} />
      <path className="run" pathLength="100" d={RIM} />
      <path id="mvSay" fill="none" d="M 432 540 A 300 106 0 0 0 1008 540" />
      <text className="say">
        <textPath href="#mvSay" startOffset="50%" textAnchor="middle">put anything on the table</textPath>
      </text>
    </svg>
  </div>
);

/** the names as the canvas writes them, each beside its figure, and the thought bubble */
export const Names = () => (
  <div className="mvNames" aria-hidden="true">
    <span className="mvThink" />
    {tableNames.map(([name, dot, place]) => (
      <i key={name} className="mvName" style={{ '--dot': dot, ...place } as Vars}>{name}</i>
    ))}
  </div>
);

/** the two wires of the board: table to shot list, shot list to film */
export const BoardWires = () => (
  <>
    <i className="mvWire w1" aria-hidden="true" />
    <i className="mvWire w2" aria-hidden="true" />
  </>
);

/** While the table is on the board: the run round its rim follows the film, the bubble reads the shot being played,
    and the table is marked "seated" (mvSeated) once it stands in its place. `root` is the #premiere section; it is only
    watched while it is less than a window away. */
export function useCanvasTable(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current;
    const stage = el?.querySelector('.assembly.leader'), board = el?.querySelector('.board');
    const run = stage?.querySelector<SVGPathElement>('.mvDesk .run'), think = stage?.querySelector('.mvThink');
    if (!el || !stage || !board || !run || !think) return;
    const film = el.querySelector<HTMLVideoElement>('.finder video'), slot = board.querySelector('.miniTable');
    const rows = [...board.querySelectorAll('.moment')];
    let said = '', frame = 0, here = false;
    const read = () => {
      const t = film ? film.currentTime || 0 : 0, k = Math.min(rows.length - 1, Math.floor(t / 2));
      run.style.strokeDasharray = Math.min(100, (t / 8) * 100).toFixed(2) + ' 100';
      const line = rows[k]?.querySelector('span span')?.textContent ?? '';
      if (line !== said) { said = line; think.textContent = line; }
    };
    read();
    const loop = () => {
      const small = stage.classList.contains('smallteam');
      if (small) read();
      let seated = false;
      if (small && slot) {                                   /* seated = the table stands in its place on the board */
        const a = stage.getBoundingClientRect(), b = slot.getBoundingClientRect(), near = b.width * 0.05;
        seated = Math.abs(a.left - b.left) < near && Math.abs(a.top - b.top) < near && Math.abs(a.width - b.width) < near;
      }
      stage.classList.toggle('mvSeated', seated);
      if (here) frame = requestAnimationFrame(loop);
    };
    /* (once more when it goes, so that it is left as it ends up) */
    const sight = new IntersectionObserver(([entry]) => { here = entry.isIntersecting; cancelAnimationFrame(frame); loop(); }, { rootMargin: '100% 0px' });
    sight.observe(el);
    return () => { sight.disconnect(); cancelAnimationFrame(frame); };
  }, [root]);
}
