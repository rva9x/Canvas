/* The research room presents three playable covers when the scan finishes.
   Preview and Use are independent actions handled by the tour engine.
   Where the wall is about what is promoted, each cover is the post that was ticked for its clip. */
import { Play } from '../../components/icons';
import { comparison, originalViews, templateLibrary } from '../../data/site';
import type { Post } from '../story/kind';
import ResearchPost, { useKindWall } from './ResearchPost';

/** The views shown for template `id`. A count entered in `originalViews` (the original post's) is used as it is;
    without one the figure is the sample from `templateLibrary`, and `demo` says so. */
export function originalCount(id: number): { demo: boolean; value: string } {
  const original = originalViews[id], demo = !Number.isSafeInteger(original) || original < 0;
  const n = demo ? templateLibrary.find(item => item[0] === id)?.[2] : original;
  const value = n === undefined ? '—' : new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
  return { demo, value };
}

/** The small print over the list: are these sample figures or the originals' own? */
const metricNote = (ids: number[]): string => (ids.some(id => originalCount(id).demo) ? 'Sample view counts' : 'Original video views');

function TemplateCard({ id, post }: { id: number; post?: Post }) {
  /* every clip in `comparison` has its row in the library */
  const title = post?.says ?? templateLibrary.find(t => t[0] === id)![1];
  const { value, demo } = originalCount(id);
  return (
    <div className="pickCover">
      <button
        type="button"
        className="pickPreview"
        data-preview-id={id}
        aria-label={post ? `Play ${title} by @${post.by}` : `Play ${title}, ${value} ${demo ? 'sample' : 'original'} views`}
        aria-haspopup="dialog"
      >
        <ResearchPost poster={'cover' + id} post={post} />
        <span className="pickCount">
          <Play />
          {post ? 'TikTok' : value}
        </span>
      </button>
      <button type="button" className="pickUse" data-template-id={id} aria-label={'Use this template · ' + title}>
        Use
      </button>
    </div>
  );
}

export default function TemplatePicks() {
  const ids = comparison.map(c => c.id), wall = useKindWall();
  return (
    <div className="shortList" role="group" aria-labelledby="pickHeading" inert>
      <div className="shortHeader">
        <b id="pickHeading">{wall ? 'Selected references' : 'Viral templates'}</b>
        <small>{wall ? 'TikTok clips' : metricNote(ids)}</small>
      </div>
      <div className="threePicks">
        {ids.map(id => (
          <TemplateCard key={id} id={id} post={wall?.reel[id]} />
        ))}
      </div>
    </div>
  );
}
