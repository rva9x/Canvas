import { useKindSet } from '../story/kind';
import './storyboard.css';

// The storyboard beside the script: five pencil panels of what is promoted, one
// to a line. The engine shows the panel of the line it is writing (the class
// "current") and keeps hold of these five pictures, so they stay for the whole
// page and only what they show changes with the choice.
export default function Storyboard() {
  const { board } = useKindSet();
  return (
    <div className="storyboard">
      {board.map(({ img, says }, i) => (
        <img key={i} className={i ? 'boardShot' : 'boardShot current'} src={img} alt={says} draggable={false} />
      ))}
    </div>
  );
}
