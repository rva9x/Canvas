/* The small bar that stays at the top while the closing block scrolls: logo, three jumps, "start for free". */
import { Action, Logo } from '../../components/parts';

export default function EndNav() {
  return (
    <div className="stickyWrap">
      <nav className="endNav" aria-label="More about 2mv">
        <Logo />
        <a href="#pricing">pricing</a>
        <a href="#testimonials">reviews</a>
        <a href="#faq">faq</a>
        <Action small>start for free</Action>
      </nav>
    </div>
  );
}
