/* The edit room, last on the tour: the reviewer and the brain at the screen where the cut plays,
   with a strip of stills under it to scrub through the first three shots. */
import { PauseGlyph } from '../../components/icons';
import { Img } from '../../components/parts';
import { M } from '../../media';
import { initialFinish, surfaceSrc, vistaPreview } from './finish';
import './paperclip-cut.css';
import Room, { Workers, type Figure } from './Room';

/* The reviewer on the left, the brain on the right */
const CAST: Figure[] = [[3, 2, 18, 16.5], [0, 1, 81, 14]];

/** Position the original desk objects over the empty canyon room. The keyboard
 * stays registered to the monitor. Each speaker can move independently of the window crop. */
function EditDesk() {
  const photo = surfaceSrc('room2', true);
  return (
    <div className="editDesk" aria-hidden="true">
      <svg className="editFurniture" viewBox="0 0 2304 1080" preserveAspectRatio="xMidYMid slice">
        <defs>
          <image id="edit-equipment" href={photo} width="2304" height="1080" />
          <radialGradient id="edit-contact">
            <stop stopOpacity=".53" />
            <stop offset="1" stopOpacity="0" />
          </radialGradient>
          <clipPath id="edit-keyboard">
            <path d="M1119 731 H1185 V808 H1301 Q1308 808 1317 838 V846 L1312 849 L1335 877 V893
              Q1152 902 968 893 V877 L992 849 L987 846 V838 Q997 808 1003 808 H1119Z" />
          </clipPath>
          <clipPath id="edit-books">
            <path d="M283 823 H307 V807 L345 795 H437 L439 807 H450 V829 L439 856 L409 871 H283Z" />
          </clipPath>
          <clipPath id="edit-lamp">
            <path d="M2033 578 L2090 525 Q2112 523 2135 539 L2136 560 L2218 667
              C2243 657 2243 693 2221 690 L2172 844 Q2220 847 2215 858
              Q2210 871 2149 864 Q2114 860 2114 853 Q2115 843 2162 844 L2213 688
              Q2203 682 2211 670 L2136 572 L2134 617 Q2131 622 2079 601 Q2031 584 2033 578Z" />
          </clipPath>
        </defs>
        <ellipse cx="1152" cy="893" rx="215" ry="14" fill="url(#edit-contact)" />
        <use href="#edit-equipment" clipPath="url(#edit-keyboard)" />
        <g transform="translate(-235 0)">
          <ellipse cx="355" cy="870" rx="97" ry="10" fill="url(#edit-contact)" />
          <use href="#edit-equipment" clipPath="url(#edit-books)" />
        </g>
        <g transform="translate(405 52) scale(.84 .94)">
          <ellipse cx="2166" cy="865" rx="69" ry="10" fill="url(#edit-contact)" />
          <use href="#edit-equipment" clipPath="url(#edit-lamp)" />
        </g>
      </svg>
      {['left', 'right'].map((side, i) => (
        <svg key={side} className={'editSpeaker ' + side} viewBox={i ? '1625 520 221 328' : '458 520 221 328'}>
          <defs>
            <clipPath id={'edit-speaker-' + side}>
              <path d={i
                ? 'M1633 811 V528 Q1633 520 1641 520 H1830 Q1838 520 1838 528 V824 Q1838 832 1830 832 H1665Z'
                : 'M466 824 V528 Q466 520 474 520 H662 Q670 520 670 528 V811 L638 832 H474 Q466 832 466 824Z'} />
            </clipPath>
          </defs>
          <ellipse cx={i ? 1743 : 560} cy="831" rx="102" ry="11" fill="url(#edit-contact)" />
          <use href="#edit-equipment" clipPath={'url(#edit-speaker-' + side + ')'} />
        </svg>
      ))}
    </div>
  );
}

/* The strip shows the first three shots. Six stills are kept of each (rough0 … rough17); it shows every other one. */
const SHOTS: number[] = [0, 1, 2];
const STILLS: number[] = [0, 2, 4];

/* The tick in a circle over the file name once the cut is saved */
const Saved = () => (
  <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <circle cx="18" cy="18" r="16" />
    <path d="m11 18 5 5 9-10" />
  </svg>
);

/** Pause, the clock, and the strip with its slider. The {' '} keep the spaces the page has between these parts. */
function EditTrack() {
  return (
    <div className="editControls">
      {' '}
      <button className="editToggle" aria-label="Pause preview">
        <PauseGlyph />
      </button>
      <time>00:00.0</time>{' '}
      <div className="strip">
        {SHOTS.map(i => (
          <div key={i}>
            {STILLS.map(k => (
              <Img key={k} name={'rough' + (6 * i + k)} />
            ))}
          </div>
        ))}{' '}
        <input type="range" min="0" max="5.79" step="0.01" defaultValue="0" aria-label="Scrub the first three shots" />
        <b />
      </div>
    </div>
  );
}

export default function EditRoom({ order }: { order: number }) {
  return (
    <Room order={order} art={2} backdrop={vistaPreview ? { art: 4, equipment: <EditDesk /> } : undefined}>
      <Workers cast={CAST} />
      <div className="display">
        <Img name="rough0" className="monitor" />
        {import.meta.env.DEV && initialFinish === 'canyon' && (
          <span className="stYours film">
            <video className="paperclipCut" muted playsInline loop preload="none"
              aria-label="Paper clips slide into place to form a daisy. A yellow pushpin lands at its center."
              poster={M + 'paperclip-bloom-poster.webp'} src={M + 'paperclip-bloom.mp4'} />
          </span>
        )}
        <div className="savedCut">
          <Saved />
          vacation.mp4
        </div>
        <EditTrack />
      </div>
    </Room>
  );
}
