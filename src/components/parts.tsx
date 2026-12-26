/* Small parts every screen uses: the wordmark, the lime button, a picture by name, a figure of the team. */
import type { CSSProperties, ReactNode } from 'react';
import { roles } from '../data/site';
import { files, wordmark } from '../media';
import { surfaceSrc } from '../sections/tour/finish';
import { Arrow } from './icons';

/** CSS with custom properties (--tone, --delay …), which React's own type leaves out */
export type Vars = CSSProperties & Record<`--${string}`, string | number>;

export const Logo = () => <a className="logo" href="#home" aria-label="2mv home" dangerouslySetInnerHTML={{ __html: wordmark }} />;

/** The lime button. Every one opens "what are we making?" (the engine listens for data-start). */
export function Action({ children = 'try canvas', small = false }: { children?: ReactNode; small?: boolean }) {
  return (
    <button className={small ? 'go small' : 'go'} data-start="">
      {children}
      <i>
        <Arrow />
      </i>
    </button>
  );
}

/** A picture by its short name (see src/media.ts). */
export const Img = ({ name, className }: { name: string; className?: string }) => (
  <img alt="" draggable={false} className={className} src={files[name]} />
);

/** A room or table photograph. The engine swaps its file when the theme or the room finish changes (data-art). */
export function Surface({ name }: { name: string }) {
  const day = typeof document !== 'undefined' && document.documentElement.dataset.theme === 'light';
  return <img className="scene-img" draggable={false} data-art={name} alt="" src={surfaceSrc(name, day)} />;
}

/** One of the eight figures. `who` is its number (see `roles`), `dir` the way it faces: 0 front, 1 left, 2 right, 3 rear. */
export function Puppet({ who, dir = 0, className = '', style }: { who: number; dir?: number; className?: string; style?: Vars }) {
  return (
    <button type="button" className={('puppet ' + className).trim()} data-who={who} data-dir={dir} style={style} aria-label={'Say hello to ' + roles[who]}>
      <span className="body">
        <img src={files['a' + who + dir]} draggable={false} alt="" />
      </span>
      <span className="bubble" />
    </button>
  );
}

export const ThemeToggle = () => (
  <button className="theme" title="Switch light and dark mode" aria-label="Change theme">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
      <g className="sun">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2" />
      </g>
      <path className="moon" d="M20.8 14.1A9 9 0 0 1 9.9 3.2a9 9 0 1 0 10.9 10.9Z" />
    </svg>
  </button>
);
