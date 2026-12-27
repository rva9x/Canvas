/* One plan of the pricing grid: name, one line, price, credits, a ticked list and its button. */
import { Arrow, Check } from '../../components/icons';
import { Action } from '../../components/parts';
import { facts, type Plan } from '../../data/site';

type Props = {
  plan: Plan;
  /** its row of `workflows`: the line under the name, then the ticked items */
  workflow: string[];
  /** the plan marked "best value" */
  featured: boolean;
};

export default function PlanCard({ plan: [label, fee, credits], workflow: [line, ...each], featured }: Props) {
  /* a plan without a price: quoted on request, so it gets other captions and a mail link instead of the button */
  const custom = fee === 'custom';
  return (
    <article className={'planCard' + (featured ? ' featured' : '')}>
      <h3>
        {label}
        {featured && <span>Best value</span>}
      </h3>
      <p>{line}</p>
      <div className="planFee">
        {/* data-fee keeps the monthly price: the monthly / yearly switch rewrites the text from it */}
        <strong data-fee={fee}>{custom ? 'Custom' : fee}</strong>
        <small>{custom ? 'tailored quote' : 'per month'}</small>
      </div>
      <span className="creditPill">{custom ? 'Custom credit volume' : credits + ' credits / mo'}</span>
      <h4>{custom ? 'Talk to 2mv about' : 'Ways to use your credits'}</h4>
      <ul>
        {each.map((item, i) => (
          <li key={i}>
            <Check />
            {item}
          </li>
        ))}
      </ul>
      {custom ? (
        <a className="go" href={'mailto:' + facts.contact + '?subject=Enterprise%20plan'}>
          Contact 2mv
          <i>
            <Arrow />
          </i>
        </a>
      ) : (
        <Action>Start for free</Action>
      )}
    </article>
  );
}
