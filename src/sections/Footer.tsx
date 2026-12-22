/* The last line of the page. */
import { Arrow } from '../components/icons';
import { Logo } from '../components/parts';

export default function Footer() {
  return (
    <footer>
      <Logo />
      <a href="#canvas">canvas</a>
      <a href="#examples">templates</a>
      <a href="#team">your viral team</a>
      <a href="#pricing">pricing</a>
      <a href="#home" className="up">
        back to top <Arrow />
      </a>
    </footer>
  );
}
