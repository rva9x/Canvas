/* Pricing, reviews, questions and the last call before the footer. */
import Cta from './closing/Cta';
import Faq from './closing/Faq';
import Praise from './closing/Praise';
import Pricing from './closing/Pricing';

export default function Closing() {
  return (
    <div className="closing">
      <Pricing />
      <Praise />
      <Faq />
      <Cta />
    </div>
  );
}
