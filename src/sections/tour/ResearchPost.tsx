import { Img } from '../../components/parts';
import { PostOverlay } from '../hero/toks';
import { KIND_ROOMS, SETS, useKindSet, wallOf, type Kind, type Post } from '../story/kind';

type Wall = ReturnType<typeof wallOf>;
/* The wall of each kind is made once. */
const walls: Partial<Record<Kind, Wall>> = {};
/** The posts about what is promoted (story/kind.ts), where the wall shows them: the twenty that pass, in the roll's
    order, and the ten that can be ticked, by the clip they stand for. Nothing where the wall keeps the library's posts. */
export function useKindWall(): Wall | null {
  const kind = useKindSet().id;
  return KIND_ROOMS ? (walls[kind] ??= wallOf(SETS[kind])) : null;
}

/** One tile of the wall. With a post: a still of it and, unless it only passes, a canvas over it for its clip, which is
    only fetched when it is to play (ResearchRoom.tsx). Without one: the library's still. */
export default function ResearchPost({ poster, post, passes }: { poster: string; post?: Post; passes?: boolean }) {
  if (!post) return <Img name={poster} />;
  return (
    <span className="researchPost" aria-hidden="true">
      <img src={post.img} alt="" decoding="sync" draggable={false} />
      {!passes && <canvas key={post.src} data-clip={post.src} />}
      <PostOverlay given={post} />
    </span>
  );
}
