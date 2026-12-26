/* Pricing (#pricing): the heading, the monthly / yearly switch, one card per plan, and the "need help" button.
   The engine rewrites the prices when the switch is pressed (src/engine/site.js). */
import { Arrow } from '../../components/icons';
import type { Vars } from '../../components/parts';
import { facts, plans, workflows } from '../../data/site';
import PlanCard from './PlanCard';

/* the grid gets one column per plan */
const columns: Vars = { '--columns': plans.length };

export default function Pricing() {
  return (
    <section id="pricing" className="endWidth">
      <div className="pricingHead">
        <div>
          <span className="tagPricing">pricing</span>
          <h2>Start with free 2mv credits.</h2>
        </div>
        <div className="period" role="group" aria-label="Billing cycle">
          <button data-cycle="0" aria-pressed="true">
            monthly
          </button>
          <button data-cycle="1" aria-pressed="false">
            yearly <b>{facts.annualDiscount}% off</b>
          </button>
        </div>
      </div>
      <div className="plansGrid" aria-live="polite" style={columns} data-columns={plans.length}>
        {plans.map((plan, i) => (
          <PlanCard key={i} plan={plan} workflow={workflows[i]} featured={i === 1} />
        ))}
      </div>{' '}
      <button className="hire managed">
        need help running your accounts? <Arrow />
      </button>
    </section>
  );
}
