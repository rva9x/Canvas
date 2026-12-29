import { useState } from 'react';
import { Img } from '../../components/parts';
import { files } from '../../media';
import { PostOverlay } from '../hero/toks';
import { KIND_ROOMS, KINDS, SETS, useKind, wallOf, type Kind, type Post } from '../story/kind';
import { vistaPreview } from './finish';

type Wall = ReturnType<typeof wallOf>;
/* The wall of each kind is made once. */
const walls: Partial<Record<Kind, Wall>> = {};
/* A post's place in its set (found by its picture) makes its counts a little different from the next one's, as the clip
   number does for a library post. It travels with the post: the same reactions wherever the post is on the wall. */
const PLACE = new Map(KINDS.flatMap(kind => SETS[kind].wall.map((post, i) => [post.img, i] as const)));

/** The posts about what is promoted (story/kind.ts), where the wall shows them: the twenty that pass, in the roll's
    order, and the ten that can be ticked, by the clip they stand for. Nothing where the wall keeps the library's posts. */
export function useKindWall(): Wall | null {
  const kind = useKind();
  return KIND_ROOMS && vistaPreview ? (walls[kind] ??= wallOf(SETS[kind])) : null;
}

/** Only load a movie when previewing it. The scan can move dozens of stills at once.
    A post about what is promoted (`post`) takes the library post's place and is a picture only: it has no clip, so
    nothing plays under the pointer. When what is promoted changes, the picture and the texts change where they are. */
export default function ResearchPost({ id, poster, preview = false, post }: { id: number; poster: string; preview?: boolean; post?: Post }) {
  const [playing, setPlaying] = useState(false);
  if (!vistaPreview) return <Img name={poster} />;
  if (post) return (
    <span className="researchPost" aria-hidden="true">
      <img src={post.img} alt="" draggable={false} />
      <PostOverlay id={PLACE.get(post.img)!} given={post} />
    </span>
  );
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
