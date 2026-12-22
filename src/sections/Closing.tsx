/* The closing block: a sticky bar, pricing, reviews, questions and the last call. The page's last line is Footer.tsx. */
import Cta from './closing/Cta';
import EndNav from './closing/EndNav';
import Faq from './closing/Faq';
import Praise from './closing/Praise';
import Pricing from './closing/Pricing';

export default function Closing() {
  return (
    <div className="closing">
      <EndNav />
      <Pricing />
      <Praise />
      <Faq />
      <Cta />
    </div>
  );
}
