import { useState } from 'react';
import { Img } from '../../components/parts';
import { files } from '../../media';
import { PostOverlay } from '../hero/toks';
import { vistaPreview } from './finish';

/** Only load a movie when previewing it. The scan can move dozens of stills at once. */
export default function ResearchPost({ id, poster, preview = false }: { id: number; poster: string; preview?: boolean }) {
  const [playing, setPlaying] = useState(false);
  if (!vistaPreview) return <Img name={poster} />;
  return (
    <span
      className="researchPost"
      aria-hidden="true"
      onPointerEnter={event => {
        if (preview && event.pointerType === 'mouse' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
          setPlaying(true);
        }
      }}
      onPointerLeave={() => setPlaying(false)}
    >
      <Img name={poster} />
      {playing && <video src={files['clip' + id]} poster={files[poster]} muted playsInline autoPlay loop />}
      <PostOverlay id={id} />
    </span>
  );
}
