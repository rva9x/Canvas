/* The switch over the room: Product, App or Person. It stands outside the room's frame, between the headline and the
   room (Yiru: a switch outside the frame, so that the visitor can change between the three at any time), and it is
   the same in all five rooms: whatever is chosen here is what the whole tour is about (kind.ts).
   NOT SHOWN any more, except by the address ?switch=1: she crossed it out. The three now stand on the table and are
   chosen there (TablePick.tsx). It is kept for the question whether the later rooms want a switch of their own.
   Each of the three is its thing and its name; the chosen one is black with its name in lime. While nobody has chosen,
   the table in the first room shows the three in turn (TablePick.tsx) and the black key goes along with it.
   It is put into the pin by hand, before the room: the pin's own children are the engine's. The engine fades the
   headline and puts the tabs out of reach where the tour comes and goes; this follows both. Styles: kind-switch.css. */
import { useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { KINDS, KIND_ON, SETS, setKind, useKind, useKindOwn } from './kind';
import './kind-switch.css';

/** Whether the switch is shown: only when the address asks for it (?switch=1). */
export const KIND_SWITCH = KIND_ON && new URLSearchParams(location.search).get('switch') === '1';

const ASK = 'What are we promoting?';

function Switch() {
  const kind = useKind(), own = useKindOwn(), at = KINDS.indexOf(kind);
  const keys = useRef<(HTMLButtonElement | null)[]>([]);
  /* the arrows go to the next one and choose it, as in any group of which one is chosen */
  const key = (e: KeyboardEvent) => {
    const by = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!by || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.repeat) return;
    const next = (at + by + 3) % 3;
    setKind(KINDS[next]);
    keys.current[next]?.focus({ preventScroll: true });
  };
  return (
    <div className={own ? 'kindSwitch own' : 'kindSwitch'} role="radiogroup" aria-label={ASK} style={{ '--at': at } as CSSProperties} onKeyDown={key}>
      <i className="kindPill" />
      {KINDS.map((k, i) => (
        <button key={k} ref={el => { keys.current[i] = el; }} type="button" role="radio" className="kindKey" aria-checked={k === kind} tabIndex={k === kind ? 0 : -1} onClick={() => setKind(k)}>
          <span className="kindPic"><img src={SETS[k].thumb} alt="" draggable={false} /></span>
          <b>{SETS[k].name}</b>
        </button>
      ))}
    </div>
  );
}

export default function KindSwitch() {
  const [row, setRow] = useState<HTMLElement | null>(null);
  useLayoutEffect(() => {
    const pin = document.querySelector<HTMLElement>('#tour .tourpin'), room = pin?.querySelector(':scope > .gallery');
    const head = pin?.querySelector<HTMLElement>(':scope > .roomhead'), foot = pin?.querySelector<HTMLElement>(':scope > .railfoot');
    if (!pin || !room || !head || !foot) return;
    const el = document.createElement('div');
    el.className = 'kindRow';
    pin.insertBefore(el, room);
    const follow = () => {
      if (el.style.opacity !== head.style.opacity) el.style.opacity = head.style.opacity;
      /* out of reach with the tabs, and also while it is all but faded out: a switch that is not seen must not be pressed */
      const away = foot.inert || (head.style.opacity !== '' && +head.style.opacity < .1);
      if (el.inert !== away) el.inert = away;
    };
    const watch = new MutationObserver(follow);
    watch.observe(head, { attributes: true, attributeFilter: ['style'] });
    watch.observe(foot, { attributes: true, attributeFilter: ['inert'] });
    follow();
    setRow(el);
    return () => { watch.disconnect(); el.remove(); };
  }, []);
  return row && createPortal(<Switch />, row);
}
