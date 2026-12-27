/* After "our own accounts": who 2mv is for. The seven-audience timeline is the default. Earlier previews:
     ?for=trio    built for, as three light cards side by side (Yiru: three cards next to each other, and not black).
                  The page says whom 2mv is for and what it does for each of them: every card has its group's
                  picture, its name and a sentence or two about what it gets. All three are read at once; nobody is
                  asked anything here (the question is put at the meeting table: TablePick.tsx).
     ?for=stage   built for, on one black panel: the three names in large type, what the one that is showing gets
                  under its name, and one scene that re-forms with it. It moves on by itself until a name is picked.
     ?for=ask     the question "Who are you creating for?" on the same panel: one of three is chosen (a radio group)
     ?for=cards   the question as three light cards, each with its own picture (the first version)
   Who the three are, from the people 2mv has met: independent editors and motion designers who sell their own hands
   ("video cuts, motion, design"); agencies that make launch videos for one tech client after another; and teams
   with a product of their own, who would otherwise hire the first two.
   Earlier versions only: the crew's own figures stand in for the people. What 2mv does for each group (GROUPS) is put
   together from what the page already says elsewhere (data/site.ts: audiences, faqRows) and waits for its real words.
   Styles: audience-stage.css for the three cards and the panel; public/styles/story.css (.stWho…) for the section
   and the first version's cards. */
import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Check, LineIcon } from '../../components/icons';
import { Img, type Vars } from '../../components/parts';
import { choose, useCycle } from '../../hooks';
import { M } from '../../media';
import AudienceTimeline from './AudienceTimeline';
import './audience-stage.css';

type Kind = 'solo' | 'agency' | 'brand';
/* built for: the group, and what 2mv does for it */
const GROUPS: [kind: Kind, name: string, does: string][] = [
  ['solo', 'Solo editors', '2mv handles the trend research, the script and the shot list. You keep the craft: every shot is yours to change on the canvas.'],
  ['agency', 'Agencies', 'One project per client: research, scripts, finished videos and a client-ready report. Take on more clients without hiring.'],
  ['brand', 'In-house teams', 'Paste your product link. The crew takes it from trend research to a finished video, ready to post on TikTok, Reels and Shorts.']
];
/* the question: the answer, and who gives it */
const CHOICES: [kind: Kind, name: string, line: string][] = [
  ['solo', 'On my own', 'An editor, a motion designer, a creator'],
  ['agency', 'Agency', 'We make content for clients'],
  ['brand', 'Our own brand', 'An in-house team with a product']
];
const STEP: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
const WAY = new URLSearchParams(location.search).get('for');

const Shop = () => <LineIcon path='<path d="M4.5 11v8.5h15V11M3 7.5 4.6 4h14.8L21 7.5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0ZM10 19.5v-4.6h4v4.6"/>' />;
const Camera = () => <LineIcon path='<rect x="2.8" y="6.5" width="12.4" height="11" rx="2.6"/><path d="m15.2 10.6 6-3.2v9.2l-6-3.2"/>' />;
const Heart = () => <LineIcon path='<path d="M20.5 5.6c-2.3-2.4-6.1-1.9-8.5.9-2.4-2.8-6.2-3.3-8.5-.9-2.2 2.2-2.1 5.8.4 8.4l8.1 7.3 8.1-7.3c2.5-2.6 2.6-6.2.4-8.4Z"/>' />;

/* the stage's signs. Whose name the videos go out under: the maker's own, or a product's (five made-up marks) */
const Me = () => <LineIcon path='<circle cx="12" cy="12" r="3.7"/><path d="M15.7 8.3v5a2.5 2.5 0 0 0 5 0V12a8.7 8.7 0 1 0-3.4 6.9"/>' />;
const MARKS = [
  '<path d="M12 2.8 20 7.4v9.2l-8 4.6-8-4.6V7.4Z"/><path d="M4.3 7.6 12 12l7.7-4.4M12 12v8.8"/>',
  '<path d="M12 3c.6 4.8 4.2 8.4 9 9-4.8.6-8.4 4.2-9 9-.6-4.8-4.2-8.4-9-9 4.8-.6 8.4-4.2 9-9Z"/>',
  '<circle cx="8.9" cy="12" r="5.7"/><circle cx="15.1" cy="12" r="5.7"/>',
  '<path d="M4 10v4M8 6v12M12 3.5v17M16 7v10M20 10v4"/>',
  '<path d="M13 2.5 4.5 13.5H12l-1 8 8.5-11H12Z"/>'
];
/* the crafts: the cut, and the curve a motion designer bends */
const Cut = () => <LineIcon path='<circle cx="6" cy="6.2" r="2.9"/><circle cx="6" cy="17.8" r="2.9"/><path d="M20.5 4.5 8.2 15.8M14.6 14.4l5.9 5.1M8.2 8.2 12 12"/>' />;
const Ease = () => <LineIcon path='<path d="M4.6 18.6C12.5 18.6 9.5 5.4 19.4 5.4"/><circle cx="3.6" cy="18.6" r="1.5"/><circle cx="20.4" cy="5.4" r="1.5"/>' />;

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

/** The scene of the panel. Who makes the videos stands on the floor; who they are for hangs above as lime tiles; dotted
    lines join them. Solo: one maker under their own name, with the two crafts they do themselves. Agency: a team under
    five clients' products. In-house: the same team, all on one product. Every part is always there; audience-stage.css
    places it by the panel's data-at, so that it re-forms. */
const Scene = () => (
  <div className="stForStage" aria-hidden="true">
    <i className="stForPad" />
    <svg className="stForWires" viewBox="0 0 100 100">
      <g data-for="solo"><path d="M50 33.5V26.5" /></g>
      <g data-for="agency"><path d="M17.5 51.5Q13 47 12.6 39.5M23.5 51.5Q28.6 42 29.8 27.8M50 50.5V23.5M76.5 51.5Q71.4 42 70.2 27.8M82.5 51.5Q87 47 87.4 39.5" /></g>
      <g data-for="brand"><path d="M21.5 51.5Q24.5 36.5 39 30M50 50.5V34.5M78.5 51.5Q75.5 36.5 61 30" /></g>
    </svg>
    <Img name="a32" className="stForMate l" />
    <Img name="a41" className="stForMate r" />
    <Img name="a50" className="stForYou" />
    {MARKS.map((path, i) => (
      <i key={i} className={'stForChip ' + 'abcde'[i]}>
        {i === 2 && <span className="stForMe"><Me /></span>}
        <span className="stForMark"><LineIcon path={path} /></span>
      </i>
    ))}
    <i className="stForChip stForTool cut"><Cut /></i>
    <i className="stForChip stForTool ease"><Ease /></i>
  </div>
);

/* The pictures of the three cards: small scenes set with the page's own figures and toys, no signs and no lines.
   Who makes the videos are figures of the crew (a different one in every card); what the videos are for are the three
   rubber toys of the sheet (a product, an app, a person: TablePick.tsx).
     solo     one maker, large: the one with the film strip in its hands
     agency   a team of three, and in front of it a row of other people's things: one of each kind
     brand    a team of three round one thing, their own: it stands in the middle, the largest thing in the picture
   A piece: its file, where it stands (the middle of its foot: x and y) and how tall it is, in hundredths of the
   picture's width (the picture is 100 × 75). Later pieces stand in front. */
type Piece = [file: string, x: number, y: number, tall: number];
const SCENES: Record<Kind, Piece[]> = {
  solo: [['a41.webp', 52, 70, 61]],
  agency: [['a00.webp', 50, 48, 39], ['a32.webp', 20, 54, 43], ['a61.webp', 80, 54, 43], ['duck.png', 27, 71, 23], ['kind-app.webp', 50, 72, 25], ['kind-person.webp', 73, 71, 23]],
  brand: [['a50.webp', 50, 50, 41], ['a21.webp', 20, 61, 45], ['a72.webp', 80, 61, 45], ['kind-app.webp', 50, 71, 33]]
};
/* how much of its file a thing fills (left, top, right, bottom, as shares of the file) and how wide it is for its
   height. A figure's file is cut to the figure; a toy stands in the middle of a square. */
const FIT: Record<string, [l: number, t: number, r: number, b: number, wide: number]> = {
  'a00.webp': [0, 0, 1, 1, .98], 'a21.webp': [0, 0, 1, 1, .93], 'a32.webp': [0, 0, 1, 1, .91], 'a41.webp': [0, 0, 1, 1, .875],
  'a50.webp': [0, 0, 1, 1, .86], 'a61.webp': [0, 0, 1, 1, .87], 'a72.webp': [0, 0, 1, 1, .9],
  'duck.png': [.185, .161, .833, .862, .93], 'kind-app.webp': [.255, .146, .746, .875, .67], 'kind-person.webp': [.253, .154, .747, .867, .69]
};

function Picture({ kind }: { kind: Kind }) {
  return (
    <div className="stForArt" aria-hidden="true">
      {SCENES[kind].map(([file, x, y, tall], i) => {
        const [l, t, r, b, wide] = FIT[file], k = 100 / (b - t);    /* the file's height, in hundredths of the thing's */
        return (
          <i key={i} style={{ '--x': x, '--y': y, '--h': tall, '--w': tall * wide, '--i': i } as Vars}>
            <img src={M + file} alt="" draggable={false} style={{ height: k + '%', bottom: -(1 - b) * k + '%', translate: -(l + r) * 50 + '% 0' }} />
          </i>
        );
      })}
    </div>
  );
}

/** Built for, as three cards side by side: the group's picture, its name, and what 2mv does for it. Nothing is
    chosen and nothing moves on: it is read. */
function BuiltCards() {
  return (
    <section className="stWho" aria-labelledby="stWhoTitle">
      <h2 id="stWhoTitle">2mv is built for</h2>
      <ul className="stForRow">
        {GROUPS.map(([kind, name, does]) => (
          <li key={kind} className="stForCard">
            <Picture kind={kind} />
            <h3>{name}</h3>
            <p>{does}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Built for, on one panel. The three groups are a list; the one that is showing is white and has under it what 2mv
    does for it, the other two are grey and closed. Pointing at a name or tabbing to it shows it, a click keeps it there. */
function BuiltStage() {
  const root = useRef<HTMLElement>(null), list = useRef<HTMLUListElement>(null);
  const [at, set] = useCycle(root, GROUPS.length, 5600, true);
  /* the three are not equally long: the open one is given the height of the longest (--does), so that the panel and
     the page under it stay where they are while it changes */
  useLayoutEffect(() => {
    const el = list.current!;
    const fit = () => el.style.setProperty('--does', Math.ceil(Math.max(...[...el.querySelectorAll('.stForLine span')].map(text => text.getBoundingClientRect().height))) + 'px');
    const size = new ResizeObserver(fit);
    size.observe(el);
    document.fonts?.ready.then(fit);
    fit();
    return () => size.disconnect();
  }, []);
  return (
    <section ref={root} className="stWho stFor" aria-labelledby="stWhoTitle">
      <div className="stForPanel" data-at={GROUPS[at][0]}>
        <div className="stForSay">
          <h2 id="stWhoTitle">2mv is built for</h2>
          <ul ref={list} className="stForList stForGroups">
            {GROUPS.map(([kind, name, does], i) => (
              <li key={kind} className={i === at ? 'stForGroup on' : 'stForGroup'}>
                <h3><button type="button" aria-pressed={i === at} {...choose(set, i)}>{name}</button></h3>
                <div className="stForLine"><div><p><span>{does}</span></p></div></div>
              </li>
            ))}
          </ul>
        </div>
        <Scene />
      </div>
    </section>
  );
}

/** The question, on the same stage: one of the three answers is chosen. */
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
        <Scene />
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
  return WAY === 'cards' ? <Cards /> : WAY === 'ask' ? <Stage /> : WAY === 'stage' ? <BuiltStage /> : WAY === 'trio' ? <BuiltCards /> : <AudienceTimeline />;
}
