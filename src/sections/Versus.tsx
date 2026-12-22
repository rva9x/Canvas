/* "other tools make videos. 2mv makes videos that perform.": 2mv beside three other tools.
   From 1101 px up it is one question at a time (the pills; it moves on by itself until the first click);
   below that it is the whole table. public/styles/picks.css shows one or the other. Both read the same rows. */
import { useRef } from 'react';
import { versus } from '../data/site';
import { crew } from '../media';
import { useCycle } from '../hooks';

const Title = () => (
  <>
    <span>other tools make videos.</span> 2mv makes videos that perform.
  </>
);

/** the whole table, for narrow pages */
const Table = () => (
  <div className="mvScroll">
    <table className="mvTable" aria-label="2mv compared with Higgsfield, Creatify and Virlo">
      <thead>
        <tr>
          <th scope="col" />
          {versus.tools.map((tool, c) => (
            <th key={tool} scope="col" className={c === 0 ? 'us' : undefined}>{tool}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {versus.rows.map(([question, ...answers]) => (
          <tr key={question}>
            <th scope="row">{question}</th>
            {answers.map((answer, c) => (
              <td key={c} className={c === 0 ? 'us' : undefined}>{answer}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

/** one question at a time, for wide pages */
function OneQuestion() {
  const root = useRef<HTMLDivElement>(null);
  const [at, set] = useCycle(root, versus.rows.length, 3800);
  return (
    <div ref={root} className="pk pkVs">
      <h2 className="pkH">
        <Title />
      </h2>
      <div className="pkTabs" role="group" aria-label="Compare by">
        {versus.rows.map(([question], n) => (
          <button key={question} type="button" className="pkPill" aria-pressed={n === at} onClick={() => set(n, true)}>{question}</button>
        ))}
      </div>
      <div className="pkCols">
        {versus.tools.map((tool, c) => (
          <div key={tool} className={c === 0 ? 'pkC pkUs' : 'pkC'}>
            <div className="pkHd">
              {c === 0 && <img src={crew('brain')} alt="" />}
              <b>{tool}</b>
            </div>
            <div className="pkAns">
              {versus.rows.map((row, n) => (
                <p key={n} className={n === at ? 'pkAt' : undefined}>{row[c + 1]}</p>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="pkAsof">{versus.asOf}</p>
    </div>
  );
}

export default function Versus() {
  return (
    <section id="versus" className="mvSec pkOn" aria-labelledby="versusTitle">
      <div className="mvIntro">
        <h2 id="versusTitle">
          <Title />
        </h2>
      </div>
      <Table />
      <p className="mvAsOf">{versus.asOf}</p>
      <OneQuestion />
    </section>
  );
}
