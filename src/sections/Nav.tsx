/* The bar at the top: logo, links, theme button, "start free". */
import { Action, Logo, ThemeToggle } from '../components/parts';

export default function Nav() {
  return (
    <header className="nav">
      <Logo />
      <nav aria-label="Main">
        <a href="#brief">how it works</a>
        <a href="#canvas">canvas</a>
        <a href="#examples">templates</a>
        <a href="#pricing">pricing</a>
      </nav>
      <ThemeToggle />
      <Action small>start free</Action>
      <button className="burger" aria-label="Toggle menu" aria-expanded="false">
        <i />
        <i />
      </button>
    </header>
  );
}
