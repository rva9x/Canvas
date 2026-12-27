/* After the canvas: the method worked on 2mv's own accounts before it became a product.
   PLACEHOLDER. No figure here is real, so none is shown: every open value is null and is marked as still to come.
   Fill in RESULTS and VIDEOS from the fact sheet; what is filled in loses its mark by itself.
   Like the audience screen after it, this one is a stop: it fills the window and stays while the page scrolls on a little. */
type Open = string | null;
const RESULTS: [label: string, value: Open][] = [['total views', null], ['followers gained', null], ['videos posted', null]];
const VIDEOS: { account: Open; views: Open; picture: Open }[] = [
  { account: null, views: null, picture: null }, { account: null, views: null, picture: null },
  { account: null, views: null, picture: null }, { account: null, views: null, picture: null }
];
const open = RESULTS.some(([, v]) => !v) || VIDEOS.some(v => !v.account || !v.views || !v.picture);

export default function Ours() {
  return (
    <section className="stOurs" aria-labelledby="stOursTitle">
      {/* the screen is a stop on the way down: .stOursHold is what stays in the window, .stOursIn what fits into it (story.css) */}
      <div className="stOursHold">
        <div className="stOursIn">
          <div className="stOursHead">
            <div>
              {open && <span className="stOpen">占位 · 等事实底稿的账号和数字</span>}
              <h2 id="stOursTitle">We ran it on our own accounts first.</h2>
              <p>The product came second.</p>
            </div>
            <dl>
              {RESULTS.map(([label, value]) => <div key={label} className={value ? undefined : 'open'}><dd>{value ?? '待填'}</dd><dt>{label}</dt></div>)}
            </dl>
          </div>
          <ul>
            {VIDEOS.map((v, i) => (
              <li key={i} className={v.picture ? undefined : 'open'}>
                {v.picture ? <img src={v.picture} alt="" loading="lazy" /> : <span>真实视频 {i + 1}</span>}
                <p><b>{v.account ?? '@账号待填'}</b>{v.views ? v.views + ' views' : '播放量待填'}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
