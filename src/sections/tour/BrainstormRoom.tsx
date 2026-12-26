/* The brainstorm room, first on the tour: the whole team at the round table,
   and the button that asks for your product link. */
import Assembly from '../../components/Assembly';
import { ProductLink } from '../../components/icons';
import Room from './Room';
import { initialFinish } from './finish';

export default function BrainstormRoom({ order }: { order: number }) {
  return (
    <Room order={order} art={0} wing={initialFinish !== 'canyon'}>
      <Assembly size="insideRoom" />
      {/* opens "what are we making?" (the engine listens for data-start) */}
      <button type="button" className="tableLink" data-start="" aria-haspopup="dialog">
        <ProductLink />
        Paste your product link
      </button>
    </Room>
  );
}
