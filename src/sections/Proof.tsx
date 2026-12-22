/* The results band (#proof): what 2mv earned on its own accounts, written as one sentence with three
   example clips set into it, and under it the hand-off of the duck towards the next screen. */
import { Arrow, Play } from '../components/icons';
import { Img } from '../components/parts';
import { facts, reels, trustStyles } from '../data/site';
import type { Reel } from '../data/site';
import { seconds } from '../media';

/* The example clips set into the sentence, by id (see `reels`). */
const sampleIds = [2, 10, 9];
/* The figure that takes the duck in the hand-off: the researcher, facing left. */
const friend = 'a21';

const samples: Reel[] = sampleIds.flatMap((id) => reels.filter(([reel]) => reel === id));

/** a clip's length the way a player shows it: 14 → "0:14" */
const stamp = (length: number): string => Math.floor(length / 60) + ':' + String(length % 60).padStart(2, '0');

/** One example clip, small enough to sit in the line of type. A press opens it in the player. */
function ProofSample({ reel: [id, label] }: { reel: Reel }) {
  return (
    <button
      type="button"
      className="proofSample"
      data-proof-clip={id}
      aria-label={'Play ' + label + ' example, ' + stamp(seconds(id))}
      aria-haspopup="dialog"
    >
      {' '}
      <Img name={'cover' + id} />
      <span className="proofStamp" aria-hidden="true">
        <Play />
      </span>
    </button>
  );
}

/** The hand-off. The first two marks are empty: the figure and the duck that fly down the page land on them. */
const Handoff = () => (
  <span className="handoffGroup">
    <i className="handoffSender" aria-hidden="true" />
    <i className="handoffDuck" aria-hidden="true" />
    <i className="handoffFriend" aria-hidden="true">
      <Img name={friend} />
    </i>
  </span>
);

export default function Proof() {
  /* of the three facts (views, followers, ad spend) the sentence uses the first and the last */
  const [[reach, views], , [spend]] = facts.proof;
  return (
    <section id="proof" className="trust" data-trust={trustStyles[1]} aria-label="Results on 2mv’s own accounts">
      <div className="proofInner">
        <div className="proofInline">
          <h2>
            <span data-rise="">
              2mv earned <b>{reach}</b>
            </span>{' '}
            <span className="inView" data-rise="">
              {views + '. '}
              <span className="inlineSamples" role="group" aria-label="Example videos">
                {samples.map((reel) => (
                  <ProofSample key={reel[0]} reel={reel} />
                ))}
              </span>
            </span>{' '}
            <span data-rise="">
              2mv spent <b>{spend}</b> on ads.
            </span>
          </h2>
          <div className="proofRelay">
            <Handoff />
            <a className="duckNext" href="#brief">
              See 2mv’s playbook in action <Arrow />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
