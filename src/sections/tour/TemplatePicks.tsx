/* "Viral templates": the three templates the research room ends on, each a poster with its view count
   and "Use this template". The engine shows the list once the scan of the references has settled. */
import { Play } from '../../components/icons';
import { Img } from '../../components/parts';
import { comparison, originalViews, templateLibrary } from '../../data/site';

/** The views shown for template `id`. A count entered in `originalViews` (the original post's) is used as it is;
    without one the figure is the sample from `templateLibrary`, and `demo` says so. */
function originalCount(id: number): { demo: boolean; value: string } {
  const original = originalViews[id], demo = !Number.isSafeInteger(original) || original < 0;
  const n = demo ? templateLibrary.find(item => item[0] === id)?.[2] : original;
  const value = n === undefined ? '—' : new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
  return { demo, value };
}

/** The small print over the list: are these sample figures or the originals' own? */
const metricNote = (ids: number[]): string => (ids.some(id => originalCount(id).demo) ? 'Sample view counts' : 'Original video views');

function TemplateCard({ id }: { id: number }) {
  /* every clip in `comparison` has its row in the library */
  const [, title] = templateLibrary.find(t => t[0] === id)!;
  const { value, demo } = originalCount(id);
  return (
    <div className="viralCard">
      <button type="button" className="viralPoster" data-preview-id={id} aria-label={'Play ' + title}>
        <Img name={'cover' + id} />
        <span className="templatePlay">
          <Play />
        </span>
        <span className="templateViews" title={(demo ? 'Sample' : 'Original') + ' view count'}>
          {value + ' views'}
        </span>
      </button>
      <div className="templateFoot">
        <strong>{title}</strong>
        <button type="button" data-template-id={id} aria-label={'Use this template · ' + title}>
          Use this template
        </button>
      </div>
    </div>
  );
}

export default function TemplatePicks() {
  const ids = comparison.map(c => c.id);
  return (
    <div className="shortList" inert>
      <div className="shortHeader">
        <b>Viral templates</b>
        <small>{metricNote(ids)}</small>
      </div>
      <div className="threePicks">
        {ids.map(id => (
          <TemplateCard key={id} id={id} />
        ))}
      </div>
    </div>
  );
}
