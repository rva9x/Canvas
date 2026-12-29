/* The nine lanes of posts are shared by the round table and Story.
   Each lane repeats twice for seamless scrolling. */
import { templateLibrary } from '../../data/site';
import { files } from '../../media';
/** What lies on the table right now, as Roundtable.tsx last drew it: how far the posts have run, how open the table is, and
    the table on its stage (pixels). The next screen takes the wall over from here (story/Story.tsx). */
export const tableNow = { stage: null as HTMLElement | null, posts: null as HTMLElement | null, run: 0, open: 0, cx: 0, cy: 0, rx: 1, ry: 1 };
export const WIDE = 97, HIGH = 186;                            /* the wall: how wide a post is where the table's half height is HIGH */
/* the wall lies back on the table a little: turned by LEAN degrees about the table's level middle line and seen from DEPTH
   of its units away, so its lanes close in toward the far rim. ?lean=0 shows it upright, as it was */
const asked = new URLSearchParams(location.search).get('lean');
export const LEAN = asked === null || isNaN(+asked) ? 34 : Math.min(60, Math.max(0, +asked)), DEPTH = 620;

const POSTS = ([
  [2, 'maya.frames', 'wait for the pull back', '#reveal #fyp', 0],
  [10, 'goldenhours', 'she heard the treat bag', '#dogsoftiktok', 0],
  [11, 'cart.pov', 'pov: you are the cart', '#shopping #pov', 0],
  [9, 'beat.passer', 'pass the beat', '#transition', 0],
  [12, 'lunchloop', 'lunch, but make it stop motion', '#mealprep', 0],
  [13, 'macro.daily', 'closer. no, closer.', '#macro', 0],
  [7, 'lane.four', 'race day', '#trackandfield', 0],
  [3, 'onset.diaries', 'take 4. nobody was ready.', '#bts', 0],
  [8, 'slowmornings', 'do not disturb', '#sundayreset', 2100000],
  [5, 'paper.cuts', 'we have something to tell you', '#announcement', 960000]
] as const).map(([id, by, says, tags, views]) => ({ id, by, says, tags, views: templateLibrary.find(([t]) => t === id)?.[2] ?? views }));
/* a library post, or one that is given to PostOverlay with its own picture */
type Post = { id: number; by: string; says: string; tags: string; views: number; img?: string };
const N = POSTS.length;
/* the wall: nine lanes of four posts each */
const LANES = Array.from({ length: 9 }, (_, i) => [0, 7, 4, 1].map(j => (i * 3 + j) % N));

const short = (n: number) => n >= 1e6 ? (n / 1e6).toFixed(1).replace('.0', '') + 'M' : n >= 1e4 ? (n / 1e3).toFixed(1).replace('.0', '') + 'K' : Math.round(n).toLocaleString('en-US');
/* likes, comments, shares: a usual share of the views, a little different for each */
const counts = ({ id, views }: Post) => [[.104, 0], [.0011, 1], [.0061, 3]].map(([part, i]) => short(views * part * (.8 + ((id * 7 + i * 3) % 10) / 22)));

const ICONS = {
  like: 'M13.9 4.37C15.43 2.35 17.53 1.58 19.63 2.02c1.1.24 2.67 1.15 3.7 2.76 1.07 1.67 1.53 4.02.46 6.97-.83 2.3-2.62 4.45-4.43 6.15-1.82 1.7-3.75 3.06-5.02 3.76l-.44.24-.44-.24c-1.27-.7-3.2-2.05-5.03-3.76-1.8-1.7-3.59-3.84-4.42-6.15-1.07-2.95-.61-5.3.46-6.97C5.5 3.17 7.07 2.26 8.17 2.02c2.1-.44 4.2.33 5.73 2.35Z',
  comment: 'M21.1 17.62c2.08-2.04 3.3-4.16 3.3-6.64 0-5.01-4.7-9.08-10.5-9.08S3.4 5.97 3.4 10.98c0 5.02 4.85 8.47 10.65 8.47v1.89c0 .42.45.69.83.5 1.42-.75 4.35-2.39 6.22-4.22ZM8.8 9.76a1.48 1.48 0 0 1 1.5 1.45 1.48 1.48 0 0 1-1.5 1.46 1.48 1.48 0 0 1-1.5-1.46A1.48 1.48 0 0 1 8.8 9.76Zm6.6 1.45a1.48 1.48 0 0 0-1.5-1.45 1.48 1.48 0 0 0-1.5 1.45 1.48 1.48 0 0 0 1.5 1.46 1.48 1.48 0 0 0 1.5-1.46Zm3.6-1.45a1.48 1.48 0 0 1 1.5 1.45 1.48 1.48 0 0 1-1.5 1.46 1.48 1.48 0 0 1-1.5-1.46 1.48 1.48 0 0 1 1.5-1.45Z',
  share: 'M14.68 2.18a.99.99 0 0 0-1.68.7v4.17c-2.7.17-5.02 1.1-6.72 2.83C4.39 11.83 3.4 14.66 3.4 18.24a.99.99 0 0 0 1.68.69c1.67-1.65 3.82-2.28 5.63-2.47.9-.1 1.68-.09 2.24-.05h.05v4.52a.99.99 0 0 0 1.66.71l9.43-8.75a.99.99 0 0 0 .02-1.4l-9.43-9.3Z'
};
const Icon = ({ d }: { d: string }) => <svg viewBox="2.9 1.4 22 21" aria-hidden="true"><path d={d} fillRule="evenodd" /></svg>;

/** The wall and the research screen show the same post for a given clip. */
function PostDetails({ post, avatar = false }: { post: Post; avatar?: boolean }) {
  const [likes, comments, shares] = counts(post);
  return (
    <>
      <span className="tkRail">
        {avatar && <span className="postAvatar" style={{ backgroundImage: 'url(' + (post.img ?? files['cover' + post.id]) + ')' }} />}
        <span className={'tkAct' + (post.id % 3 === 2 ? ' liked' : '')}><Icon d={ICONS.like} /><b>{likes}</b></span>
        <span className="tkAct"><Icon d={ICONS.comment} /><b>{comments}</b></span>
        <span className="tkAct"><Icon d={ICONS.share} /><b>{shares}</b></span>
      </span>
      <span className="tkText">
        <b>@{post.by}</b>
        <span className="tkCaption">{post.says} <strong>{post.tags}</strong></span>
      </span>
    </>
  );
}

/** The overlay of the library post for clip `id`, or of a post that is `given` instead of looked up (the research wall's
    posts about what is promoted): its own picture is the avatar, and `id` is then only its number, which makes its
    counts and its heart a little different from the next one's. */
export function PostOverlay({ id, given }: { id: number; given?: Required<Omit<Post, 'id'>> }) {
  const post: Post | undefined = given ? { ...given, id } : POSTS.find(p => p.id === id);
  return post ? <span className="postOverlay" aria-hidden="true"><PostDetails post={post} avatar /></span> : null;
}

function Tok({ post }: { post: Post }) {
  return (
    <div className="tk mini">
      <img src={files['cover' + post.id]} alt="" draggable={false} />
      <PostDetails post={post} />
    </div>
  );
}

export function Toks() {
  return (
    <div className="rtToks" data-kind="wall" aria-hidden="true">
      {LANES.map((lane, i) => (
        <div className="tkLane" key={i}>
          {[...lane, ...lane].map((n, j) => <Tok key={j} post={POSTS[n]} />)}
        </div>
      ))}
    </div>
  );
}

const mod = (v: number, n: number) => ((v % n) + n) % n;
const WALL_GAP = 10;

/** Scale each lane to the table and alternate its direction. Both sections use the same clock.
    lean: how far the wall lies back (degrees); Story stands it up again as it leaves the table. */
export function runToks(root: HTMLElement) {
  const lanes = [...root.querySelectorAll<HTMLElement>('.tkLane')];
  let shown = true;
  return (run: number, open: number, cx: number, cy: number, rx: number, ry: number, u: number, lean = LEAN) => {
    const open2 = open > .004;
    if (open2 !== shown) { shown = open2; root.style.visibility = shown ? 'visible' : 'hidden'; }
    if (!shown) return;
    root.style.clipPath = `ellipse(${rx * open}px ${ry * open}px at ${cx}px ${cy}px)`;
    const one = ry / HIGH, s = one / (2 * u);                 /* one: a unit of the layout, on the screen */
    const pitch = (WIDE + WALL_GAP) * one, long = (WIDE * 16 / 9 + WALL_GAP) * 4 * one;
    /* all nine lanes are on one plane through the table's middle: every lane's own place comes after the plane's turn */
    const plane = `translate(${cx}px,${cy}px)` + (lean > .01 ? ` perspective(${DEPTH * one}px) rotateX(${lean}deg)` : '');
    lanes.forEach((l, i) => {
      const y = mod(run * (34 + (i * 37) % 30) * one * (i % 2 ? -1 : 1) + i * 131 * one, long);
      l.style.transform = `${plane} translate(${(i - (lanes.length - 1) / 2) * pitch}px,${y - long * 1.5}px) scale(${s}) translate(-50%,0)`;
    });
  };
}
