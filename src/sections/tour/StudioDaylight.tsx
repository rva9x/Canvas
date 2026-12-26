import { obstructions } from './CanyonWindow';
import { initialFinish, surfaceSrc } from './finish';
import './daylight.css';

// In a local review, ?daylight=0 shows the original plate and 100 the new lighting.
const preview = import.meta.env.DEV ? new URLSearchParams(location.search).get('daylight') : null;
const fill = preview && Number.isFinite(Number(preview)) ? Math.min(100, Math.max(0, Number(preview))) / 100 : 1;

// Lift the midtones of the brushed silver and ease into the highlights of the LEDs.
const curve = [0, .145, .376, .606, .769, .873, .936, .976, 1]
  .map((value, i) => (1 - fill) * i / 8 + fill * value)
  .join(' ');

// Reuse the plate already loaded by Surface. The window stays ungraded even if motion is off.
export function CabinLight({ art }: { art: number }) {
  if (initialFinish !== 'canyon' || fill === 0) return null;
  const shape = obstructions[art] ? art : 'plain';
  return (
    <img className="daylightShell" alt="" draggable={false} src={surfaceSrc('room' + art, true)}
      style={{ clipPath: `url(#studio-shell-${shape})` }} />
  );
}

export default function StudioDaylight() {
  if (initialFinish !== 'canyon' || fill === 0) return null;
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
      <defs>
        {/* The same prop silhouettes occlude the landscape and receive the indoor light. */}
        {Object.entries({ ...obstructions, plain: '' }).map(([name, props]) => (
          <clipPath key={name} id={`studio-shell-${name}`} clipPathUnits="objectBoundingBox">
            <path clipRule="evenodd" d="M0 0H1V1H0Z M.138176 .212922H.861824C.892955 .212922 .909612 .253783 .909612 .318976V.528522C.909612 .596042 .891862 .628172 .858547 .628172H.135991C.104861 .628172 .089787 .591385 .089787 .529686V.318976C.089787 .252619 .108138 .212922 .138176 .212922Z" />
            {props && <path transform={`scale(${1 / 2304} ${1 / 1080})`} d={props} />}
          </clipPath>
        ))}
        <filter id="studio-daylight" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feComponentTransfer result="lit">
            <feFuncR type="table" tableValues={curve} />
            <feFuncG type="table" tableValues={curve} />
            <feFuncB type="table" tableValues={curve} />
          </feComponentTransfer>
          {/* Keep the original oak where red exceeds blue. Feather the transition over the grain. */}
          <feColorMatrix in="SourceGraphic" values="1 0 0 0 0
                                                     0 1 0 0 0
                                                     0 0 1 0 0
                                                     6 0 -6 0 -.32" />
          <feComposite operator="over" in2="lit" />
        </filter>
      </defs>
    </svg>
  );
}
