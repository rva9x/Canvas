/* After "our own accounts": who the visitor makes videos for. One of three is chosen, as in the product's first
   question. Drawn two ways, with the same choices and the same behaviour (a radio group):
     (nothing)    one stage: a black panel, the answers in large type, and one scene that re-forms with the answer
     ?for=cards   three cards side by side, each with its own picture (the first version)
   PLACEHOLDER: the crew's own figures stand in for the illustrations, and the choice is not used anywhere yet.
   Styles: audience-stage.css for the stage; public/styles/story.css (.stWho…) for the section and the cards. */
import { useRef, useState, type KeyboardEvent } from 'react';
import { Check, LineIcon } from '../../components/icons';
import { Img } from '../../components/parts';
import './audience-stage.css';

type Kind = 'solo' | 'agency' | 'brand';
const CHOICES: [kind: Kind, name: string, line: string][] = [
  ['solo', 'On my own', 'A creator, a side hustle, a small shop'],
  ['agency', 'Agency', 'We make content for clients'],
  ['brand', 'Our own brand', 'An in-house team with a product']
];
const STEP: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
const CARDS = new URLSearchParams(location.search).get('for') === 'cards';

const Shop = () => <LineIcon path='<path d="M4.5 11v8.5h15V11M3 7.5 4.6 4h14.8L21 7.5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0ZM10 19.5v-4.6h4v4.6"/>' />;
const Camera = () => <LineIcon path='<rect x="2.8" y="6.5" width="12.4" height="11" rx="2.6"/><path d="m15.2 10.6 6-3.2v9.2l-6-3.2"/>' />;
const Heart = () => <LineIcon path='<path d="M20.5 5.6c-2.3-2.4-6.1-1.9-8.5.9-2.4-2.8-6.2-3.3-8.5-.9-2.2 2.2-2.1 5.8.4 8.4l8.1 7.3 8.1-7.3c2.5-2.6 2.6-6.2.4-8.4Z"/>' />;

/** which of the three is chosen, and the radio group's keys: the arrows move the choice and the focus with it */
function useChoice() {
  const [at, setAt] = useState(0);
  const group = useRef<HTMLDivElement>(null);
  const onKey = (e: KeyboardEvent) => {
    const step = STEP[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (at + step + CHOICES.length) % CHOICES.length;
    setAt(next);
    group.current?.querySelectorAll<HTMLElement>('[role=radio]')[next]?.focus();
  };
  return { at, setAt, group, onKey };
}

/** One stage. The cards compare three pictures; here there is one, and it changes. The same maker stands in all
    three answers, and what is round it re-forms: alone with a camera and a heart, under three clients' shops, or
    in a team of three under one shop. Every part is always there; audience-stage.css places it by data-at. */
function Stage() {
  const { at, setAt, group, onKey } = useChoice();
  return (
    <section className="stWho stFor" aria-labelledby="stWhoTitle">
      <div className="stForPanel" data-at={CHOICES[at][0]}>
        <div className="stForSay">
          <h2 id="stWhoTitle">Who are you creating for?</h2>
          <div ref={group} className="stForList" role="radiogroup" aria-labelledby="stWhoTitle" onKeyDown={onKey}>
            {CHOICES.map(([kind, name, line], i) => (
              <button key={kind} type="button" role="radio" aria-checked={i === at} tabIndex={i === at ? 0 : -1} className="stForPick" onClick={() => setAt(i)}>
                <b>{name}<i className="stForTick"><Check /></i></b>
                <span className="stForLine"><span><em>{line}</em></span></span>
              </button>
            ))}
          </div>
        </div>
        <div className="stForStage" aria-hidden="true">
          <i className="stForPad" />
          <svg className="stForWires" viewBox="0 0 100 100">
            <path d="M41 42.5Q33 40.5 28.8 32.5" />
            <path className="mid" d="M50 41.5V23" />
            <path d="M59 42.5Q67 40.5 71.2 32.5" />
          </svg>
          <Img name="a32" className="stForMate l" />
          <Img name="a41" className="stForMate r" />
          <Img name="a50" className="stForYou" />
          <i className="stForChip stForShop a"><Shop /></i>
          <i className="stForChip stForShop b"><Shop /></i>
          <i className="stForChip stForShop c"><Shop /></i>
          <i className="stForChip stForCam"><Camera /></i>
          <i className="stForChip stForHeart"><Heart /></i>
        </div>
      </div>
    </section>
  );
}

/** the picture of one card: figures of the crew, and small chips for what they make it for.
    Everything is placed in percent of a 3:2 box (public/styles/story.css, .stWhoArt). */
function Art({ kind }: { kind: Kind }) {
  if (kind === 'solo') return (
    <span className="stWhoArt solo" aria-hidden="true">
      <i><Camera /></i>
      <i><Heart /></i>
      <Img name="a50" />
    </span>
  );
  if (kind === 'agency') return (
    <span className="stWhoArt agency" aria-hidden="true">
      {/* one maker, three clients */}
      <svg className="stWhoWires" viewBox="0 0 300 200">
        <path d="M139 95Q112 93 91 79M150 99V58M161 95Q188 93 209 79" />
      </svg>
      <i><Shop /></i>
      <i><Shop /></i>
      <i><Shop /></i>
      <Img name="a70" />
    </span>
  );
  return (
    <span className="stWhoArt brand" aria-hidden="true">
      {/* one product, a team of its own */}
      <i><Shop /></i>
      <Img name="a30" />
      <Img name="a10" />
      <Img name="a00" />
    </span>
  );
}

function Cards() {
  const { at, setAt, group, onKey } = useChoice();
  return (
    <section className="stWho" aria-labelledby="stWhoTitle">
      <h2 id="stWhoTitle">Who are you creating for?</h2>
      <div ref={group} className="stWhoRow" role="radiogroup" aria-labelledby="stWhoTitle" onKeyDown={onKey}>
        {CHOICES.map(([kind, name, line], i) => (
          <button key={kind} type="button" role="radio" aria-checked={i === at} tabIndex={i === at ? 0 : -1} className="stWhoCard" onClick={() => setAt(i)}>
            <span className="stWhoDot"><Check /></span>
            <Art kind={kind} />
            <b>{name}</b>
            <span className="stWhoLine">{line}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

export default function Audience() {
  return CARDS ? <Cards /> : <Stage />;
}
