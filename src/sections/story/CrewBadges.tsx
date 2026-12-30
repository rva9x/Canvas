/* Who the crew are (Meet.tsx): eight work badges, each held up by one magnet (Yiru, 2026-12-29: "这一页要不要玩一下
   工作证的感觉", then "把杆子改成磁扣呢"; "拿掉冰箱吧": they hang on the page itself). Press one and it turns over to show the
   work; pulled about it hangs from its magnet, and let go it swings back.
   Everything is placed in the 1440 × 820 frame; --u is one pixel of it. The names are those of hero/roles.tsx. The work on
   the backs is an example, written for this page.

   The way in and out ("融入进去的时候记得前后过渡自然一点"): the ground is the page's own, as before and after. The five who
   sit on the canvas jump off it, each into the photograph on their own badge ("图1这里过渡到图2 自然一点，小人延续下去"), and
   the bird jumps out of his and goes on to the templates: ScreenLinks.tsx moves them. Styles: crew-badges.css. */
import { useLayoutEffect, useRef, type ReactNode } from 'react';
import type { Vars } from '../../components/parts';
import { files, wordmark } from '../../media';
import { calm } from '../hero/clock';
import { ROLES } from '../hero/roles';
import { CASES } from './cases';
import { BIRD } from './Decode';
import { AT_TABLE } from './FlowFive';
import { SETS } from './kind';
import { links, type Hop } from './links';
import './crew-badges.css';

const milk = SETS.product, gold = CASES[1];
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const part = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
const pop = (v: number) => 1 + 2.4 * (v - 1) ** 3 + 1.4 * (v - 1) ** 2;
const clock = (s: number) => `0:${String(s).padStart(2, '0')}`;

const Icon = ({ d }: { d: string }) => <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.65}><path d={d} /></svg>;
const Flip = ({ says }: { says: string }) => <button className="cbFlip" type="button" aria-label={says}><Icon d="M16 7.2c3.5.8 5.7 2.6 5.7 4.8 0 3-4.4 5.4-9.7 5.4S2.3 15 2.3 12c0-2.6 3.3-4.8 7.8-5.3m-3.3-3.5 3.7 3.4-3.3 3.7" /></button>;
const Yes = () => <span className="cbTick"><Icon d="m6.6 12.3 3.5 3.5 7.7-8" /></span>;
const No = () => <span className="cbTick no"><Icon d="m6 6 12 12m0-12L6 18" /></span>;
/** still n of the finished film (its strip is ten in a row) */
const Still = ({ n, y = 50 }: { n: number; y?: number }) => <span className="cbStill" style={{ backgroundImage: `url(${milk.film.strip})`, backgroundPosition: `${n / 9 * 100}% ${y}%` }} />;
const Magnet = () => <span className="cbMagnet"><i /></span>;
const Bars = ({ n }: { n: number }) => (
  <svg className="cbBars" aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 116 24">
    {Array.from({ length: 39 }, (_, i) => <rect key={i} x={i * 3} width={[1, 2, 1.5, 2.6, 1, .7, 2.2][(i * i + i * n + Math.floor(i / 7)) % 7]} height="24" fill="currentColor" />)}
  </svg>
);

/* tag: under the name on the badge. h: how tall they stand; ratio: of their picture; tint, pw: the photograph, and how wide they are in it.
   gives, of, work: the back of the badge */
type Own = { tag: string; h: number; ratio: string; tint: string; pw: number; gives: string; of?: string; work: ReactNode };
const OWN: Record<number, Own> = {
  0: { tag: 'Picks the idea', h: 372, ratio: '730/744', tint: '#d7c6f6', pw: 89, gives: 'Idea', work: (
    <span className="cbIdea"><img src={milk.obj} alt="" /><span className="cbLines">{['A shelf in the morning', 'One drop, one ripple', 'Before and after'].map((s, i) => <span key={s} className={i === 1 ? 'cbRow picked' : 'cbRow'}>{s}{i === 1 && <Yes />}</span>)}</span></span>) },
  2: { tag: 'Finds the hook', h: 400, ratio: '598/760', tint: '#b7e9ce', pw: 87, gives: 'Breakdown', of: `${gold.name} · ${clock(gold.whole)}`, work: (
    <span className="cbIdea cbStudied"><img src={gold.thumb} alt="" /><span className="cbLines">{gold.scenes.map((s, i) => <span key={s.shown} className="cbRow"><time>{clock(s.shown)}</time>{s.phase}<i style={{ '--len': `${Math.max(30, ((gold.scenes[i + 1]?.shown ?? gold.whole) - s.shown) * 4.4)}%` } as Vars} /></span>)}</span></span>) },
  5: { tag: 'Writes the script', h: 372, ratio: '652/760', tint: '#efceb4', pw: 94, gives: 'Script', work: (
    <span className="cbScript">{milk.lines.map((s, i) => <span key={s} className={i % 2 ? 'does' : ''}><time>{clock([0, 1, 2, 3, 5][i])}</time>{s}</span>)}</span>) },
  3: { tag: 'Scores the script', h: 362, ratio: '730/750', tint: '#b9d6f9', pw: 99, gives: 'Score', work: (
    <span className="cbReview"><span className="cbRow"><s>“{milk.first}”</s><b>4</b></span><span className="cbRow picked">{milk.lines[0]}<b>9</b></span><span className="cbScores">{([['Hook', 90], ['Pacing', 80], ['Ending', 90]] as const).map(([s, v]) => <span key={s}>{s}<i style={{ '--points': `${v}%` } as Vars} /></span>)}</span></span>) },
  4: { tag: 'Plans each shot', h: 372, ratio: '664/760', tint: '#ffe39b', pw: 97, gives: 'Storyboard', work: (
    <span className="cbTiles">{['Tilt', 'Push in', 'Rise'].map((s, i) => <span key={s}><img src={milk.board[i + 1].img} alt="" />{s}</span>)}</span>) },
  7: { tag: 'Chooses the model', h: 346, ratio: '730/700', tint: '#a6dcd9', pw: 103, gives: 'Model per shot', work: (
    <span className="cbModels"><span><b /><b>A</b><b>B</b><b>C</b></span>{([['Sharp label', 1, 1], ['Clean splash', 3, 0], ['Soft light', 8, 2]] as const).map(([s, n, pick]) => <span key={s}><span><Still n={n} />{s}</span>{[0, 1, 2].map(j => pick === j ? <Yes key={j} /> : <i key={j} />)}</span>)}</span>) },
  1: { tag: 'Organizes the footage', h: 318, ratio: '730/586', tint: '#ffc6a9', pw: 118, gives: 'Material by shot', work: (
    <span className="cbTiles">{[0, 3, 9].map((n, i) => <span key={n}><Still n={n} />Shot {i + 1}</span>)}<span><span className="cbMissing"><Icon d="M5 12h14M12 5v14" /></span>Missing</span></span>) },
  6: { tag: 'Verifies product claims', h: 372, ratio: '730/738', tint: '#ebd8bc', pw: 119, gives: 'Claims', work: (
    <span className="cbClaims"><span className="cbRow">Milky finish <Yes /></span><span className="cbRow">Twist-off cap <Yes /></span><span className="cbRow"><s>Clears skin overnight</s><No /></span></span>) }
};
const CREW = ROLES.map(r => ({ ...r, ...OWN[r.who], pic: files['a' + r.who + '0'] }));
/* who comes and goes with the page: those on the canvas, in the order they sit there, and the bird */
const HOPS = [...AT_TABLE, BIRD].map(who => CREW.findIndex(c => c.who === who));

/* where the magnets are. PIN: how far below the edge of a card its magnet sits */
const PIN = 19, W = 302, T = 197, X = [225, 555, 885, 1215], Y = [245, 253, 240, 249, 523, 518, 532, 520], LEAN = [-2.5, 1.9, -1.5, 2.5, 2, -1.35, 1.65, -2.2];
type Hang = { x: number; y: number; k: number; o: number; r: number };
const NEAR: Hang = { x: .05, y: .05, k: .0005, o: .002, r: .02 }, KEYS = Object.keys(NEAR) as (keyof Hang)[];

/** A card and its magnet: x, y (the magnet), k (how large), o (how much of it is there) and r (how the card hangs from it) run
    after where they are wanted (to), once `late` is over; pulled about it trails behind the magnet, and let go it swings out.
    rests: it hangs still, and costs nothing */
class Card {
  held = false; late = 0; rests = true; want = { x: 0, y: 0 };
  now: Hang; v: Hang = { x: 0, y: 0, k: 0, o: 0, r: 0 };
  card: HTMLElement; private magnet: HTMLElement;
  constructor(public n: HTMLElement, public to: Hang, private wake: () => void) { this.card = n.querySelector('.cbCard')!; this.magnet = n.querySelector('.cbMagnet')!; this.now = { ...to }; }
  stir() { this.rests = false; this.wake(); }
  hit(v: number) { this.v.r += v; this.stir(); }
  /** it hangs where it belongs, at once */
  still(o = 1) { this.now = { ...this.to, o }; this.v = { x: 0, y: 0, k: 0, o: 0, r: 0 }; this.late = 0; this.rests = true; }
  step(dt: number) {
    const d = dt / 4, near = 1 - Math.exp(-d * 30);
    if (this.late > 0) { this.late -= dt; return; }
    for (let i = 0; i < 4 && d; i++) for (const p of KEYS) {
      if (this.held && (p === 'x' || p === 'y')) { const m = (this.want[p] - this.now[p]) * near; this.now[p] += m; this.v[p] = clamp(m / d, -900, 900); continue; }
      const to = this.to[p] * (this.held && p === 'k' ? 1.05 : 1) + (this.held && p === 'r' ? clamp(this.v.x * .03, -17, 17) : 0);
      const [f, c] = p === 'o' ? [260, 32] : p === 'r' ? (this.held ? [130, 13] : [70, 4.6]) : [95, 17.5];
      this.v[p] += ((to - this.now[p]) * f - this.v[p] * c) * d; this.now[p] += this.v[p] * d;
    }
    if (!this.held && KEYS.every(p => Math.abs(this.to[p] - this.now[p]) < NEAR[p] && Math.abs(this.v[p]) < NEAR[p] * 12)) this.still();
  }
  draw(u: number) {
    const { x, y, k, o, r } = this.now;
    this.n.style.transform = `translate(${x * u}px,${y * u}px) rotate(${r.toFixed(2)}deg) scale(${Math.max(.01, k)})`;
    this.magnet.style.rotate = `${(-r).toFixed(2)}deg`;        /* the light on it stays where it is */
    this.n.style.opacity = clamp(o, .002).toFixed(3);          /* (never none at all: what is drawn already is there at once when it is wanted) */
  }
}

export default function CrewBadges() {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const pin = root.current!, calmly = calm(), ac = new AbortController(), on = { signal: ac.signal };
    const get = (s: string, n: ParentNode = pin) => n.querySelector<HTMLElement>(s)!, stage = get('.cbStage'), hangs = [...pin.querySelectorAll<HTMLElement>('.cbHang')];
    /* one frame after another as long as a badge is on the move */
    let id = 0, last = 0, u = 1, head = 0, laid = calmly;
    const frame = (now: number) => {
      const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now; id = 0;
      for (const h of badges) if (!h.rests) { h.step(dt); h.draw(u); }
      if (badges.some(h => !h.rests)) id = requestAnimationFrame(frame);
    };
    const wake = () => { if (!id) { last = performance.now(); id = requestAnimationFrame(frame); } };
    const badges = hangs.map((n, i) => new Card(n.parentElement!, { x: X[i % 4], y: Y[i], k: 1, o: 1, r: LEAN[i] }, wake));
    const wall = (o = 1) => badges.forEach(h => { h.still(o); h.draw(u); });
    const measure = () => {
      u = stage.offsetWidth / 1440; head = (pin.offsetHeight - 820 * u) / 2;   /* a tall window: the frame stands in its middle */
      pin.style.setProperty('--top', `${head}px`);
      badges.forEach(h => h.draw(u));
    };
    wall(+laid); measure();
    const ro = new ResizeObserver(measure); ro.observe(stage); ro.observe(pin);

    /* move it, or press it */
    badges.forEach(h => {
      const turn = () => { const back = h.card.classList.toggle('back'); if (!calmly) h.hit(back ? 40 : -40); };
      let g: { x: number; y: number; far: boolean; at: Hang } | null = null;
      h.card.querySelectorAll('.cbFlip').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); turn(); }, on));
      h.card.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === h.card) { e.preventDefault(); turn(); } }, on);
      h.card.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !g && !calmly) h.hit(clamp(-e.movementX, -14, 14) * 1.6); }, on);
      h.card.addEventListener('pointerdown', e => { if (!e.button && !e.ctrlKey && !(e.target as Element).closest('.cbFlip')) g = { x: e.clientX, y: e.clientY, far: false, at: h.now }; }, on);
      addEventListener('pointermove', e => {
        if (!g) return;
        const dx = (e.clientX - g.x) / u, dy = (e.clientY - g.y) / u;
        if (!g.far) { if (Math.hypot(dx, dy) < 5) return; g.far = h.held = true; g.at = { ...h.now }; h.n.style.zIndex = '16'; h.card.classList.add('held'); }
        h.want = { x: g.at.x + dx, y: g.at.y + dy }; h.stir();
      }, on);
      const drop = (e: PointerEvent) => {
        if (!g) return;
        const { far } = g; g = null; h.held = false; h.card.classList.remove('held');
        if (far) h.n.style.zIndex = ''; else if (e.type === 'pointerup') turn();
      };
      addEventListener('pointerup', drop, on); addEventListener('pointercancel', drop, on);
    });

    /* Those who come and go, each a figure of their own that is not there otherwise */
    const hops = HOPS.map((i): Hop => {
      const n = get(`.cbHop[data-i="${i}"]`);
      return { who: CREW[i].who, i, on: false, n, body: get('.cbHopBody', n), cut: get('.cbHopCut', n), was: n.querySelector<HTMLImageElement>('.cbHopWas') ?? undefined, tall: CREW[i].h, x: 0, y: 0, k: 1, lean: 0, crop: [], round: 0 };
    });
    /** where their photograph has them: its box in the card, turned round the magnet */
    const place = (q: Hop) => {
      const { x, y, r } = badges[q.i].to, a = r * Math.PI / 180, box = get('.cbPhoto', badges[q.i].n), img = get('img', box), front = box.offsetParent as HTMLElement;
      const l = box.offsetLeft + front.clientLeft, t = box.offsetTop + front.clientTop, w = box.offsetWidth, h = box.offsetHeight, iw = img.offsetWidth, ih = img.offsetHeight, il = l + (w - iw) / 2, it = t + .49 * h - .46 * ih;
      const px = il + iw / 2 - W * u / 2, py = it + ih - PIN * u, tall = q.tall * u;
      Object.assign(q, { x: x + (px * Math.cos(a) - py * Math.sin(a)) / u, y: y + (head + px * Math.sin(a) + py * Math.cos(a)) / u, k: ih / tall, lean: r, round: 11 * u * tall / ih,
        crop: [(t - it) / ih, (il + iw - l - w) / iw, (it + ih - t - h) / ih, (l - il) / iw].map(v => Math.max(0, v) * 100) });
    };
    const ups = badges.map(() => 1);
    links.badges = {
      pin, stage, five: hops.slice(0, -1), bird: hops[hops.length - 1],
      measure() {
        measure(); laid = true; wall();
        hops.forEach(q => { badges[q.i].card.classList.remove('back'); place(q); });   /* the photograph they come out of, or go into, is on the front */
      },
      away(q, on) {
        if (q.on === on) return false;
        q.on = on; q.n.classList.toggle('on', on); badges[q.i].card.classList.toggle('out', on);
        return true;
      },
      rise(c) {
        hangs.forEach((n, i) => {
          const v = part(c, .34 + i * .025, .62 + i * .025);
          if (v === ups[i]) return;
          ups[i] = v; n.style.scale = v === 1 ? '' : (.3 + .7 * pop(v)).toFixed(4); n.style.opacity = v === 1 ? '' : clamp(v * 2.4, .002).toFixed(3);
        });
      },
      hit(q) { badges[q.i].hit(q.i % 2 ? -26 : 26); }
    };

    /* the first time it is seen the badges are put up, one after another; not when the page has brought them (ScreenLinks.tsx) */
    const io = new IntersectionObserver(es => {
      const e = es[es.length - 1];
      if (calmly || links.crew) return;
      if (!e.isIntersecting) { if (laid) { laid = false; wall(0); badges.forEach(h => h.card.classList.remove('back')); } return; }
      if (laid || e.intersectionRatio < .25) return;
      laid = true;
      badges.forEach((h, i) => { Object.assign(h.now, { k: 1.12, o: 0, r: LEAN[i] * 3.6 }); h.late = .08 + i * .055; h.stir(); });
    }, { threshold: [0, .25] });
    io.observe(pin);
    return () => { links.badges = null; cancelAnimationFrame(id); ac.abort(); ro.disconnect(); io.disconnect(); };
  }, []);

  return (
    <div className="rtPin cbPin" ref={root}>   {/* rtPin: held in the window, and a stop of the page (Stops.tsx) */}
      <h2 className="rtLine" id="stMeetTitle"><span>Meet your AI content team.</span></h2>
      <div className="cbStage">
        {CREW.map((c, i) => (
          <div key={c.who} className="cbTie" style={{ '--w': W, '--t': T, '--tint': c.tint, '--tone': c.tone, '--pw': `${c.pw}%`, '--pic': `url(${c.pic})` } as Vars}>
            <div className="cbHang">
              <div className="cbCard" role="button" tabIndex={0} aria-label={`${c.name}. ${c.tag}`}>
                <div className="cbLift"><div className="cbHinge">
                  <div className="cbFace">
                    <div className="cbHead"><span className="cbMark" dangerouslySetInnerHTML={{ __html: wordmark }} /><span className="cbNum">CREW &nbsp;{String(i + 1).padStart(2, '0')}</span></div>
                    <div className="cbBody">
                      <span className="cbPhoto"><img src={c.pic} alt="" decoding="sync" draggable={false} style={{ aspectRatio: c.ratio }} /><i /></span>
                      <div className="cbWords"><div><b className="cbName">{c.name}</b><span className="cbTag">{c.tag}</span></div><div className="cbTail"><Bars n={i + 1} /><Flip says={`Show ${c.name}’s work`} /></div></div>
                    </div>
                  </div>
                  <div className="cbFace cbBack">
                    <div className="cbTop">{c.name}<Flip says="Turn back" /></div>
                    <span className="cbSample"><span className="cbSheet"><b>{c.gives}</b><span>{c.of ?? milk.film.file}</span></span>{c.work}</span>
                  </div>
                </div></div>
                <Magnet />
              </div>
            </div>
          </div>
        ))}
      </div>
      {/* those who are between two screens. From the top of the window, not of the frame: ScreenLinks.tsx counts from there */}
      <div className="cbHops" aria-hidden="true">
        {HOPS.map(i => <span key={i} className="cbHop" data-i={i} style={{ '--h': CREW[i].h } as Vars}><span className="cbHopBody"><span className="cbHopCut"><img src={CREW[i].pic} alt="" decoding="sync" draggable={false} style={{ aspectRatio: CREW[i].ratio }} /></span>{CREW[i].who !== BIRD && <img className="cbHopWas" alt="" decoding="sync" draggable={false} />}</span></span>)}
      </div>
    </div>
  );
}
