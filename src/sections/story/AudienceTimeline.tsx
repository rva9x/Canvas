import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import type { Vars } from '../../components/parts';
import { M } from '../../media';
import styles from './audience-timeline.module.css';

const stories = [
  {
    id: 'solo',
    name: 'Solo editors',
    title: 'Get to the first cut faster.',
    pain: 'I sit down to edit and spend the evening finding references and planning shots.',
    reply: 'Get a script and shot list based on videos in your niche. You set the pace and make the final cut.',
    img: 'Solo-editors.webp',
    alt: 'A solo editor in a red sweatshirt monitoring a surf video on her laptop.'
  },
  {
    id: 'agency',
    name: 'Agencies',
    title: 'Take on more clients without hiring.',
    pain: 'Every new client adds more research, edits and reports. My team is already at capacity.',
    reply: 'Give each client a project. Keep their research, scripts, videos and reports together for review.',
    img: 'Agencies.webp',
    alt: 'An agency team prepares three campaigns for different clients.'
  },
  {
    id: 'brand',
    name: 'In-house teams',
    title: 'Turn organic social into a growth channel.',
    pain: 'We need fresh videos every week. How do I show my team which ideas are worth repeating?',
    reply: 'Show one product from several angles. Compare watch time and bring the results to your next planning session.',
    img: 'In-house-teams.webp',
    alt: 'A brand team films a running shoe for its next campaign.'
  },
  {
    id: 'creator',
    name: 'Creators',
    title: 'Know what to post next.',
    pain: 'I post every day. Only a few videos take off, and I can’t tell why.',
    reply: 'See what works in your niche. Pick an idea and get a script and a video you can edit.',
    img: 'Creators.webp',
    alt: 'A male creator in lavender records a video with his phone and microphone.'
  },
  {
    id: 'founder',
    name: 'Founders',
    title: 'Get customers from content, without a content team.',
    pain: 'Ads keep getting more expensive. I don’t have the time or the team to make content.',
    reply: 'Share your product link. Get a series of short videos in formats your customers already watch.',
    img: 'Founders.webp',
    alt: 'A founder demonstrates an orange mushroom lamp beside a prototype and sketches at her worktable.'
  },
  {
    id: 'growth',
    name: 'Growth teams',
    title: 'See what works before you spend on ads.',
    pain: 'Our best ad is losing steam. Testing new ideas gets expensive fast.',
    reply: 'Try a few openings as organic posts. Compare watch time before you put money behind a cut.',
    img: 'Growth-teams.webp',
    alt: 'Two marketers compare two openings for the same camera ad.'
  },
  {
    id: 'ugc',
    name: 'UGC managers',
    title: 'Give creators a brief they can shoot from.',
    pain: 'The creator missed the one shot we needed. Now I have to ask for a reshoot.',
    reply: 'Give your creators a visual brief with the opening, script and every shot they need to film.',
    img: 'UGC-managers.webp',
    alt: 'A manager walks a creator through a skincare storyboard.'
  }
];
const count = stories.length;
const number = (n: number) => String(n).padStart(2, '0');

export default function AudienceTimeline() {
  const [active, setActive] = useState(() => stories.findIndex(s => s.id === 'founder'));
  const [needle, setNeedle] = useState<number | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const dragging = useRef<{ id: number; x: number; moving: boolean } | null>(null);

  // Only move the filmstrip, never the document or the other scroll-driven sections.
  const scrubbing = needle !== null;
  useLayoutEffect(() => {
    if (scrubbing) return;
    const strip = scroller.current!;
    const clip = tabs.current!.children[active];
    const center = () => {
      if (strip.scrollWidth <= strip.clientWidth) return;
      const box = clip.getBoundingClientRect();
      strip.scrollLeft += box.left + box.width / 2 - strip.getBoundingClientRect().left - strip.clientWidth / 2;
    };
    center();
    const observer = new ResizeObserver(center);
    observer.observe(strip);
    return () => observer.disconnect();
  }, [active, scrubbing]);

  function select(index: number, focus = false) {
    const next = (index + count) % count;
    setActive(next);
    if (focus) (tabs.current!.children[next] as HTMLButtonElement).focus({ preventScroll: true });
  }

  function onKey(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const fromTab = tabs.current!.contains(event.target as Node);
    if (event.key === 'ArrowLeft') select(active - 1, fromTab);
    else if (event.key === 'ArrowRight') select(active + 1, fromTab);
    else if (fromTab && event.key === 'Home') select(0, true);
    else if (fromTab && event.key === 'End') select(count - 1, true);
    else return;
    event.preventDefault();
  }

  function scrub(event: PointerEvent<HTMLDivElement>) {
    const track = event.currentTarget;
    const box = track.getBoundingClientRect();
    const step = tabs.current!.children[1].getBoundingClientRect().left - box.left;
    const x = Math.max(0, Math.min(event.clientX - box.left, box.width));
    const gap = step - tabs.current!.children[0].getBoundingClientRect().width;
    setNeedle(x / step);
    select(Math.min(count - 1, Math.floor((x + gap / 2) / step)));
  }

  function start(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    const ruler = !tabs.current!.contains(event.target as Node);
    // Swiping thumbnails scrolls them on a narrow screen. The ruler still scrubs.
    const strip = scroller.current!;
    if (!ruler && event.pointerType !== 'mouse' && strip.scrollWidth > strip.clientWidth) return;
    dragging.current = { id: event.pointerId, x: event.clientX, moving: ruler };
    if (ruler) {
      event.currentTarget.setPointerCapture(event.pointerId);
      scrub(event);
    }
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const drag = dragging.current;
    if (!drag || event.pointerId !== drag.id || !event.buttons) return;
    if (!drag.moving) {
      if (Math.abs(event.clientX - drag.x) < 5) return;
      drag.moving = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    scrub(event);
  }

  function finish(event: PointerEvent<HTMLDivElement>) {
    const drag = dragging.current;
    if (drag?.id !== event.pointerId) return;
    dragging.current = null;
    if (!drag.moving) return;
    setNeedle(null);
    if (tabs.current!.contains(document.activeElement)) select(active, true);
  }

  return (
    <section id="audience" className="stWho" aria-label="Who 2mv is for" onKeyDown={onKey}>
      <div className={styles.audience}>
        <div className={styles.stories}>
          {stories.map(({ id, title, pain, img, alt, reply }, index) => (
            <div key={id} className={styles.scene} data-group={id} role="tabpanel"
              id={`audience-${id}`} aria-labelledby={`audience-tab-${id}`} aria-hidden={active !== index}>
              <h2>{title}</h2>
              <div className={styles.stage}>
                <div className={`${styles.bubble} ${styles.pain}`}><h3>Pain</h3><p>{pain}</p></div>
                <figure>
                  <img src={M + 'audience/' + img} alt={alt} width="1536" height="1024" loading="lazy" />
                </figure>
                <div className={`${styles.bubble} ${styles.reply}`}><h3>With 2mv</h3><p>{reply}</p></div>
              </div>
            </div>
          ))}
        </div>
        <div className={styles.transport}>
          <span className={styles.counter} role="status" aria-atomic="true">
            <span className={styles.sr}>{stories[active].name}, </span>
            {number(active + 1)} / {number(count)}
          </span>
          {[-1, 1].map(step => (
            <button key={step} type="button" aria-label={step < 0 ? 'Previous audience' : 'Next audience'} onClick={() => select(active + step)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={step < 0 ? 'M15 5 8 12 15 19' : 'm9 5 7 7-7 7'} /></svg>
            </button>
          ))}
        </div>
        <div ref={scroller} className={styles.scroll}>
          <div className={styles.timeline} style={{ '--index': needle ?? active, '--count': count } as Vars}
            data-scrubbing={scrubbing} onPointerDown={start} onPointerMove={move}
            onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish}>
            <div className={styles.ruler} aria-hidden="true" />
            <div ref={tabs} className={styles.clips} role="tablist" aria-label="Choose an audience">
              {stories.map(({ id, name, img }, index) => (
                <button key={id} className={styles.clip} type="button" role="tab" id={`audience-tab-${id}`}
                  aria-controls={`audience-${id}`} aria-selected={active === index} tabIndex={active === index ? 0 : -1}
                  onClick={() => select(index)}>
                  <span>{name}</span>
                  <img src={M + 'audience/' + img} alt="" width="1536" height="1024" loading="lazy" />
                </button>
              ))}
            </div>
            <div className={styles.playhead} aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  );
}
