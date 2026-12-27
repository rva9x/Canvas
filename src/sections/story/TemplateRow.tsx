/* After "Who are you creating for?": five templates to start from, each with its views and "use this template",
   and the way to the whole library. The scroll engine does the actions: inside data-template-shelf it plays a cover
   (data-preview-id) and takes a template to the canvas (data-template-id); '2mv-library' opens the library.
   PLACEHOLDER: the first five of templateLibrary, with its sample view counts. */
import { Arrow, Play } from '../../components/icons';
import { Img } from '../../components/parts';
import { templateLibrary } from '../../data/site';
import { originalCount } from '../tour/TemplatePicks';

const FIVE = templateLibrary.slice(0, 5);

export default function TemplateRow() {
  return (
    <section className="stTpl" aria-labelledby="stTplTitle" data-template-shelf="">
      <h2 id="stTplTitle">Start from a viral template.</h2>
      <ul>
        {FIVE.map(([id, title]) => {
          const { value, demo } = originalCount(id);
          return (
            <li key={id}>
              <button type="button" className="stTplCover" data-preview-id={id} aria-haspopup="dialog" aria-label={`Play ${title}, ${value} ${demo ? 'sample' : 'original'} views`}>
                <Img name={'cover' + id} />
                <span className="stTplPlay"><Play /></span>
              </button>
              <span className="stTplViews" aria-hidden="true"><Play />{value} views</span>
              <button type="button" className="go small" data-template-id={id} aria-label={'Use this template · ' + title}>
                use this template<i><Arrow /></i>
              </button>
            </li>
          );
        })}
      </ul>
      <button type="button" className="go" aria-haspopup="dialog" onClick={() => document.dispatchEvent(new Event('2mv-library'))}>
        view more templates<i><Arrow /></i>
      </button>
    </section>
  );
}
