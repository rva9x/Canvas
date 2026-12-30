import { useEffect, useRef } from 'react';
import { M } from '../../media';
import './canyon-window.css';

// The silver frame is the same in all five 2304 × 1080 photographs. Only
// these props interrupt its opening. Coordinates are in the original art.
export const obstructions: Record<number, string> = {
  0: 'M728 685 C744 622 1148 603 1416 632 V598 Q1416 593 1434 593 T1453 598 V638 Q1568 654 1576 685 Z',
  1: 'M200 333 L267 357 C305 369 244 492 228 490 L200 482 Z M2104 333 L2037 357 C1999 369 2060 492 2076 490 L2104 482 Z',
  2: 'M466 690 V527 Q466 520 473 520 H663 Q670 520 670 527 V690 Z M1633 690 V527 Q1633 520 1640 520 H1831 Q1838 520 1838 527 V690 Z M2110 525 H2090 L2033 577 Q2028 585 2110 614 Z',
};

// Join the two faces of the near mesa along a vertical fold in the rock.
// Its outer contour follows the ridge in the original 1616 × 752 panorama.
const ridge = `M60 132 Q81 127 116 127 Q120 118 132 121 L151 120 Q180 120 195 139
  Q222 143 233 160 Q278 164 282 182 L285 221 Q288 262 316 264
  Q353 275 355 297 L358 331 Q377 332 407 385 Q415 390 453 396
  Q464 397 474 417 Q490 417 507 434 L535 450 L535 467 H60 Z
  M1177 450 Q1200 445 1209 426 Q1223 410 1260 375 Q1271 370 1279 287
  Q1295 263 1316 270 L1324 248 L1326 188 Q1326 178 1335 178
  L1339 155 Q1340 149 1352 147 Q1376 131 1390 142 Q1406 150 1419 135
  Q1426 131 1495 132 V467 H1180 Z`;

// Make a tile once, not on every frame. Fade across the overlap only, so
// the moving terrain is sharp and never has to reverse to hide a cut.
function tile(view: HTMLImageElement, x: number, width: number, overlap: number, contour?: string) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.translate(-x, -70);
  if (contour) ctx.clip(new Path2D(contour));
  ctx.drawImage(view, 0, 0);
  const ramp = ctx.createLinearGradient(x, 0, x + overlap, 0);
  ramp.addColorStop(0, 'transparent');
  ramp.addColorStop(1, 'black');
  ctx.globalCompositeOperation = 'destination-in';
  ctx.fillStyle = ramp;
  ctx.fillRect(x, 70, width, canvas.height);
  ctx.globalCompositeOperation = 'destination-over';
  ctx.drawImage(view, x + width, 70, overlap, canvas.height, x, 70, overlap, canvas.height);
  if (contour) {
    const ground = ctx.createLinearGradient(0, 432, 0, 454);
    ground.addColorStop(0, 'black');
    ground.addColorStop(1, 'transparent');
    ctx.globalCompositeOperation = 'destination-in';
    ctx.fillStyle = ground;
    ctx.fillRect(x, 70, width, canvas.height);
  }
  return new Promise<Blob | null>(resolve => canvas.toBlob(resolve));
}

/** Both strips live on the gallery, so the same two textures and animation
 * clock are shared across rooms, including while the rail is moving. */
export function useCanyonView() {
  const gallery = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = gallery.current;
    if (!root) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const urls: string[] = [];
    let visible = false, started = false, disposed = false;
    const prepare = async () => {
      if (started) return;
      started = true;
      const view = new Image();
      view.src = M + 'canyon-view.png';
      await view.decode();
      if (disposed) return;
      const [far, near] = await Promise.all([tile(view, 525, 580, 88), tile(view, 60, 1415, 20, ridge)]);
      if (disposed || !far || !near) return;
      urls.push(URL.createObjectURL(far), URL.createObjectURL(near));
      await Promise.all(urls.map(src => {
        const image = new Image();
        image.src = src;
        return image.decode();
      }));
      if (disposed) return;
      root.style.setProperty('--canyon-far', 'url(' + urls[0] + ')');
      root.style.setProperty('--canyon-near', 'url(' + urls[1] + ')');
      root.classList.add('canyonReady');
    };
    const update = () => {
      const play = visible && !reduce.matches && !document.hidden;
      root.classList.toggle('canyonMoving', play);
      // The original complete photograph stays in place if decoding fails.
      if (play) prepare().catch(() => {});
    };
    /* It is made ready in a quiet moment on the first screen: at the first sight of the rooms the page is on its way to them. */
    const idle = window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 60));
    const early = window.setTimeout(idle, 2500, () => { if (!reduce.matches) prepare().catch(() => {}); });
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }, {rootMargin: '120px'});
    observer.observe(root);
    reduce.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
    return () => {
      disposed = true;
      clearTimeout(early);
      observer.disconnect();
      reduce.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', update);
      root.classList.remove('canyonReady', 'canyonMoving');
      root.style.removeProperty('--canyon-far');
      root.style.removeProperty('--canyon-near');
      urls.forEach(url => URL.revokeObjectURL(url));
    };
  }, []);
  return gallery;
}

export function CanyonWindow({ art }: { art: number }) {
  const cut = obstructions[art];
  const id = 'canyon-glass-' + art;
  return (
    <div className="canyonView" aria-hidden="true">
      {cut && (
        <svg width="0" height="0">
          <defs>
            <clipPath id={id} clipPathUnits="objectBoundingBox">
              <path clipRule="evenodd" transform={`scale(${1 / 2304} ${1 / 1080})`}
                d={'M0 0H2304V1080H0Z ' + cut} />
            </clipPath>
          </defs>
        </svg>
      )}
      <div className="canyonMask" style={{clipPath: cut ? 'url(#' + id + ')' : undefined}}>
        <div className="canyonGlass" />
      </div>
    </div>
  );
}
