/* The page's words and lists: shots, rooms, the team, plans, audiences, questions, templates.
   One copy. The screens (src/sections) draw them and the scroll engine (src/engine/site.js) reads the same lists,
   so a sentence changed here changes everywhere it is shown. Rows are kept in the order Codex's page wrote them. */

export type Shot = [label: string, line: string, direction: string];
/** who (figure 0–7), which way it faces (0 front, 1 left, 2 right, 3 rear), and two numbers the hero flight uses */
export type Guest = [who: number, dir: number, slot: number, lean: number];
export type Seat = [who: number, dir: number];
export type TeamMember = [who: number, label: string, tone: string, detail: string, line: string];
export type SeatPlan = [seats: [x: number, y: number, w: number][], centre: [x: number, y: number]];
export type Projection = { room: SeatPlan; rim: [x: number, y: number][]; hero: SeatPlan };
export type TemplateEntry = [id: number, title: string, views: number];
export type Comparison = { id: number; seq: string[]; beats: string[] };
export type Room = [name: string, label: string, lead: string];
export type Plan = [name: string, fee: string, credits: string];
export type Facts = { proof: [figure: string, label: string][]; note: string; plans: Plan[]; annualDiscount: number; contact: string };
export type Audience = [label: string, headline: string, pain: string, solution: string, clip: number, action: string];
export type Question = [question: string, answer: string];
export type Folder = [stock: string, job: string, first: string, second: string, third: string, mascot: number];
export type Review = [name: string, role: string, lead: string, result: string, tail?: string];
export type Reel = [id: number, label: string, note: string, shift?: string];

export const roles: string[] = ['the brain','material sorter','researcher','reviewer','shoot coach','scriptwriter','fact checker','tool picker']
export const shots: Shot[] = [
 ['the hook','My $2 luxury vacation.','Open tight on a yellow duck floating in turquoise water. Keep the edges of the tub out of frame.'],
 ['the close-up','shades on.','Cut to the duck’s face. Drop the sunglasses on the beat.'],
 ['the setup','private pool.','Orbit the duck, keeping the lens just above the water.'],
 ['the reveal','it’s a bathtub.','Pull straight up to show the tap, the bubbles and the bathroom tiles.']
]
// The 05s pause belongs to the setup. The final shot still starts at 06s.
export const scriptCues = [
 {time:'00s', hint:'Find the hook', get line() { return '“'+shots[0][1]+'”' }, frame:'rough2'},
 {time:'02s', hint:'Set the pace', line:'Shades drop on the beat.', frame:'rough8'},
 {time:'04s', hint:'Build curiosity', line:'“A pool all to myself.”', frame:'rough15'},
 {time:'05s', hint:'Hold the beat', line:'Hold for one second.', frame:'rough17'},
 {time:'06s', hint:'Land the reveal', line:'Pull back for the reveal.', frame:'wide0'}
]
export const banter: string[] = ['Lead with the price.', 'Drop the shades.', 'Give it a twist.', 'Start with a close-up.', 'Try a slow zoom.']
export const promiseLine: string = '2mv finds viral templates in your niche and adapts them to your product.'
export const tourLines = (): string[] => [
 'Some templates also need a few product photos or clips.',
 promiseLine,
 '2mv turns the idea into a script that gives viewers a reason to stay until the end.',
 '2mv plans the camera moves and generates each shot for you.',
 '2mv cuts to the beat, adds captions and checks the final video before you post.'
]
export const roomHeadings: string[] = ['Tell us what you sell.','Start from a proven hit.','A hook in the first two seconds.','Every shot, ready to go.','The final cut.']
export const guests: Guest[] = [[2,0,5,11],[1,2,3,0],[0,0,1,-7],[4,0,0,-8],[3,1,4,-9]]
/* The system map shows the platform brands. */
const tiktokNote = 'M14 2h3.35a5.28 5.28 0 0 0 5.1 5.25v3.44a8.78 8.78 0 0 1-5.1-1.67v6.66a6.33 6.33 0 1 1-7.53-6.21v3.56a2.88 2.88 0 1 0 4.18 2.58Z'
const instagramMark = `<defs>
  <radialGradient id="syInstagram" gradientUnits="userSpaceOnUse" cx="5" cy="23" r="26">
    <stop stop-color="#ffdc80"/><stop offset=".25" stop-color="#ff7a00"/>
    <stop offset=".52" stop-color="#ff0169"/><stop offset=".76" stop-color="#d300c5"/>
    <stop offset="1" stop-color="#7638fa"/>
  </radialGradient>
</defs>
<g fill="none" stroke="url(#syInstagram)" stroke-width="1.95">
  <path d="M12 2.65c2.86 0 3.22.01 4.34.06 3.15.15 4.8 1.8 4.95 4.95.05 1.12.06 1.48.06 4.34s-.01 3.22-.06 4.34c-.15 3.15-1.8 4.8-4.95 4.95-1.12.05-1.48.06-4.34.06s-3.22-.01-4.34-.06c-3.15-.15-4.8-1.8-4.95-4.95-.05-1.12-.06-1.48-.06-4.34s.01-3.22.06-4.34c.15-3.15 1.8-4.8 4.95-4.95 1.12-.05 1.48-.06 4.34-.06Z"/>
  <circle cx="12" cy="12" r="4.35"/>
</g>
<circle cx="17.53" cy="6.47" r="1.25" fill="url(#syInstagram)"/>`
export const colorPlatformMarks = [
 ['TikTok', `<g transform="translate(-1.2 0)">
    <path fill="#25f4ee" transform="translate(-1.1 -1)" d="${tiktokNote}"/>
    <path fill="#fe2c55" transform="translate(1.1 1)" d="${tiktokNote}"/><path fill="currentColor" d="${tiktokNote}"/></g>`],
 ['Instagram', instagramMark],
 ['YouTube Shorts', `<circle cx="12" cy="12" r="4" fill="white"/>
      <path fill="#ff0033" fill-rule="evenodd" d="m14.55 1.32-9.3 5.2a4.62 4.62 0 0 0 .83 8.4 4.58 4.58 0 0 0 4.15 7.7l8.94-5.12a4.68 4.68 0 0 0-.79-8.49 4.68 4.68 0 0 0-3.83-7.69Zm-4.6 7.85 5.65 3.02-5.65 2.99Z"/>`]
].map(([name, paths]) => `<svg role="img" viewBox="0 0 24 24" aria-label="${name}"><title>${name}</title>${paths}</svg>`).join('')
export const proofQuestion = ['What if going viral', "wasn't just luck?"] as const
export const studioSeats: Seat[] = [[2,2],[0,0],[5,0],[1,2],[3,1],[4,1],[6,0],[7,1]]
export const studioTeam: TeamMember[] = [
 [2,'Researcher','#9edaab','Finds the hooks that keep your audience watching.','The best clips save a surprise.'],
 [6,'Fact Checker','#e4c18e','Checks every claim against your product details.','Two dollars for the duck, right?'],
 [1,'Material Sorter','#ff8843','Picks the right photos and clips for each scene.','I’ve got the sunglasses.'],
 [0,'The Brain','#c9a3fc','Turns your product’s best feature into a story.','What if $2 buys a luxury trip?'],
 [5,'Scriptwriter','#c9a182','Writes the opening line and sets up the twist.','“My $2 luxury vacation.”'],
 [4,'Shoot Coach','#ffd057','Plans the angles and camera moves for each shot.','Keep the tub out of frame.'],
 [7,'Tool Picker','#54c4c5','Chooses the tools to bring each shot to life.','Let’s try a slow zoom.'],
 [3,'Reviewer','#669eff','Checks the pacing and makes sure the ending lands.','Save the wide shot for last.']
]
export const roster: Seat[] = [[4,2],[0,0],[6,0],[1,2],[3,1],[2,1],[5,0],[7,0]]
export const projection: Projection = {"room": [[[17.35, 22.8, 13.1], [41.6, 39.45, 11.75], [58.4, 39.45, 11.45], [34.1, 5.2, 13.3], [82.65, 22.8, 12.9], [65.9, 5.2, 12.95], [28.35, 35.65, 11.55], [71.65, 35.65, 11.6]], [50.0, 38.405]], "rim": [[67.919, 37.941], [67.728, 38.198], [67.509, 38.45], [67.261, 38.696], [66.986, 38.936], [66.685, 39.17], [66.36, 39.397], [66.011, 39.618], [65.64, 39.832], [65.248, 40.039], [64.835, 40.239], [64.404, 40.431], [63.955, 40.617], [63.489, 40.795], [63.007, 40.966], [62.51, 41.129], [61.999, 41.285], [61.475, 41.433], [60.938, 41.573], [60.39, 41.706], [59.831, 41.832], [59.262, 41.95], [58.684, 42.06], [58.098, 42.162], [57.504, 42.257], [56.903, 42.344], [56.295, 42.424], [55.681, 42.496], [55.063, 42.56], [54.44, 42.617], [53.813, 42.666], [53.182, 42.708], [52.549, 42.742], [51.914, 42.769], [51.277, 42.788], [50.639, 42.799], [50.0, 42.803], [49.361, 42.799], [48.723, 42.788], [48.086, 42.769], [47.451, 42.742], [46.818, 42.708], [46.187, 42.666], [45.56, 42.617], [44.937, 42.56], [44.319, 42.496], [43.705, 42.424], [43.097, 42.344], [42.496, 42.257], [41.902, 42.162], [41.316, 42.06], [40.738, 41.95], [40.169, 41.832], [39.61, 41.706], [39.062, 41.573], [38.525, 41.433], [38.001, 41.285], [37.49, 41.129], [36.993, 40.966], [36.511, 40.795], [36.045, 40.617], [35.596, 40.431], [35.165, 40.239], [34.752, 40.039], [34.36, 39.832], [33.989, 39.618], [33.64, 39.397], [33.315, 39.17], [33.014, 38.936], [32.739, 38.696], [32.491, 38.45], [32.272, 38.198], [32.081, 37.941], [31.922, 37.679], [31.794, 37.412], [31.7, 37.141], [31.64, 36.866], [31.615, 36.588], [31.68, 34.47], [31.693, 34.196], [31.731, 33.922], [31.795, 33.649], [31.885, 33.378], [31.999, 33.107], [32.139, 32.839], [32.304, 32.573], [32.494, 32.309], [32.708, 32.049], [32.946, 31.792], [33.209, 31.539], [33.494, 31.29], [33.803, 31.045], [34.134, 30.805], [34.488, 30.57], [34.863, 30.341], [35.26, 30.117], [35.677, 29.9], [36.114, 29.689], [36.57, 29.484], [37.046, 29.287], [37.539, 29.097], [38.05, 28.914], [38.578, 28.739], [39.121, 28.572], [39.68, 28.414], [40.253, 28.264], [40.84, 28.122], [41.44, 27.989], [42.051, 27.866], [42.674, 27.752], [43.307, 27.647], [43.949, 27.551], [44.6, 27.466], [45.258, 27.39], [45.923, 27.324], [46.594, 27.268], [47.27, 27.222], [47.949, 27.186], [48.631, 27.16], [49.315, 27.145], [50.0, 27.14], [50.685, 27.145], [51.369, 27.16], [52.051, 27.186], [52.73, 27.222], [53.406, 27.268], [54.077, 27.324], [54.742, 27.39], [55.4, 27.466], [56.051, 27.551], [56.693, 27.647], [57.326, 27.752], [57.949, 27.866], [58.56, 27.989], [59.16, 28.122], [59.747, 28.264], [60.32, 28.414], [60.879, 28.572], [61.422, 28.739], [61.95, 28.914], [62.461, 29.097], [62.954, 29.287], [63.43, 29.484], [63.886, 29.689], [64.323, 29.9], [64.74, 30.117], [65.137, 30.341], [65.512, 30.57], [65.866, 30.805], [66.197, 31.045], [66.506, 31.29], [66.791, 31.539], [67.054, 31.792], [67.292, 32.049], [67.506, 32.309], [67.696, 32.573], [67.861, 32.839], [68.001, 33.107], [68.115, 33.378], [68.205, 33.649], [68.269, 33.922], [68.307, 34.196], [68.32, 34.47], [68.385, 36.588], [68.36, 36.866], [68.3, 37.141], [68.206, 37.412], [68.078, 37.679]], "hero": [[[14, 40.9, 18.8], [41, 57.25, 19], [59, 57.1, 18.3], [28.4, 18.85, 20.6], [86, 40.9, 18.75], [71.6, 18.85, 20.1], [26.2, 51.05, 17.1], [73.8, 51.05, 17.4]], [50.0, 53.292]]}
export const originalViews: Record<number, number> = {}
export const templateLibrary: TemplateEntry[] = [
 [2,'The big reveal',12400000],[10,'Run to camera',8700000],[11,'Cart POV',5300000],
 [9,'Pass the beat',4100000],[12,'Stop motion',3200000],[13,'Extreme close-up',2700000],
 [8,'Behind the paper',2100000],[7,'Race day',1800000],[3,'Behind the scenes',1400000],
 [5,'One word a page',960000]
]
export const penIcon: string = '<path d="m15 5 4 4M4 20l4.6-1 12-12a2.8 2.8 0 0 0-4-4L4.5 15.1 4 20ZM13 20h7"/>'
export const comparison: Comparison[] = [
 {id:2,seq:['source2_4','source2_3','source2_5'],beats:['A face','Pull back','A whole city']},
 {id:10,seq:['source10_1','source10_5','source10_7'],beats:['Tall grass','A wagging tail','A puppy']},
 {id:11,seq:['source11_1','source11_4','source11_9'],beats:['Empty cart','Boxes pile up','Brand reveal']}
]
export const scanReel: number[] = [8,2,10,11,9, 3,12,5,7,13]
export const rooms: Room[] = [
 ['brainstorm room','brainstorm','the brain'],
 ['research room','research','trend analyst'],
 ['script room','script','scriptwriter'],
 ['film room','film','shoot coach'],
 ['edit room','edit','reviewer']
]
export const facts: Facts = {
 "proof":[["150M+","organic views"],["100K+","followers*"],["$0","ad spend"]],
 "note":"* 2mv grew its accounts past 100K followers. Individual posts reached tens of millions of views.",
 "plans":[["Kick-off","$29","600"],["Pro","$79","1,650"],["Scale","$199","4,200"],["Enterprise","custom","custom"]],
 "annualDiscount":20,
 "contact":"hi@2mv.ai"
}
export const plans: Plan[] = facts.plans
export const audiences: Audience[] = [
 ['Creators','Stop guessing. Start growing.',
  'You post every day and nothing takes off. You never know what to post next. Editing eats your evenings.',
  'Your team finds what’s working in your niche, writes it, and hands you finished videos. You just post.',9,'watch the handoff'],
 ['Founders and small brands','Get customers from content, not ad spend.',
  'Ads keep getting more expensive. You don’t have the time or the team for content. Your videos look nice but don’t bring customers.',
  'Drop your product link and get a steady stream of videos that put your product inside the formats people already stop for.',11,'watch the cart fill up'],
 ['Brand and marketing teams','Ship more content that performs, and show why.',
  'You need more content than your team can make. Polished brand videos get no reach. It’s hard to show leadership what’s working.',
  'Research-backed content at volume, organized by project, with reports you can share with your boss.',12,'see a repeatable format'],
 ['Agencies','Take on more clients without hiring.',
  'Every new client means more headcount. Clients pay for results, not effort. Research and scripting eat your margin.',
  'One project per client. Research, plans, finished videos, and client-ready reports, in hours instead of weeks.',5,'see a launch idea'],
 ['Growth and ad teams','Feed your ads with videos that already won.',
  'Creative fatigue sets in fast, and testing new concepts is slow.',
  'A steady supply of videos built on proven patterns. Boost the organic winners as ads.',2,'compare the openings'],
 ['UGC and influencer managers','Briefs your creators can’t get wrong.',
  'Creators miss the brief, and half the content doesn’t perform.',
  'Hand creators a proven template with the hook, script, and shot list.',10,'download the creator brief']
]
export const folders: Folder[] = [
 ['#dfff8a','Pass it on','Hand off the headphones.','Cut on the beat.','Let the next person take over.',0],
 ['#ffdbad','Cart cam','Start with an empty cart.','Drop in one clue at a time.','Let the last item name the brand.',4],
 ['#d2e4ff','Lunch on repeat','Lock the camera overhead.','Swap the lunch on every cut.','Use the same framing next week.',2],
 ['#f6d4de','Launch day','Start with a single word.','Turn each page to the beat.','Save the name for the last page.',5],
 ['#c9f4ef','Opening test','A   My $2 luxury vacation.','B   Guess where I am.','Keep the last six seconds.',3],
 ['#e3d3ff','Creator brief','Open tight on the duck.','Drop the shades on cue.','Pull back to reveal the bathtub.',6]
]
export const hookTexts: string[] = ['My $2 luxury vacation.','Guess where I am.']
export const workflows: string[][] = [
 ['Let 2mv create your first product video.','Get references from your niche','Get a hook and a timed script','Preview the shots in Canvas','Download a finished cut'],
 ['Build a series and find an opening that sticks.','Compare trending formats','Try different opening lines','Edit individual shots in Canvas','Compare results after posting'],
 ['Run more creative tests across products and teams.','Plan a series for each product','Adapt a format for new audiences','Test several cuts side by side','Track what to make again'],
 ['Plan a workflow around your brands, volume and team.','Map out your production needs','Discuss brand and team workflows','Plan a custom credit volume','Request a tailored quote']
]
export const highlights: Review[][] = [
 [['Mia','Skincare founder','Frame-by-frame notes helped Mia see why particular moments ','held attention on Reels and TikTok','.'],
 ['Priya','SaaS founder','Short videos became ','a leading source of signups',' after Priya used patterns from successful clips to plan her posts.'],
 ['Sam','Social media lead','Sam finished ','a month’s worth of research in an afternoon','.'],
 ['Kai','AI founder','A shoot planned with 2mv reached ','6.2 million views',', Kai’s best result that quarter.'],
 ['Taylor','Tech creator','Taylor spotted ','a recurring pattern',' in her own clips that she’d overlooked.']],
 [['Derek','Retail marketing director','Derek coordinated a publishing calendar across ','more than 40 stores','.'],
 ['Jordan','Mobile app growth lead','Research that took Jordan a day now takes ','about 20 minutes','.'],
 ['Casey','Media growth lead','Casey saw more posts take off in the first month across a portfolio of ','over 30 brands','.'],
 ['Alex','Gaming founder','After months of testing, Alex’s first video using the playbook ','passed a million views','.'],
 ['Riley','Fashion creator','Riley turned a single report into a video that reached ','8.2 million views in a week','.']]
]
export const faqRows: Question[] = [
 ['What is 2mv Studio?','2mv is your viral video team. Share your product link and eight AI agents take it from trend research to a finished video, ready to post.'],
 ['How is 2mv different from a video generator?','Give 2mv a product link and its AI agents work together to find an idea, write a script, plan each shot and edit your video. You don’t have to prompt each step or move files between tools.'],
 ['Do I need prompts, footage or editing skills?','Start with a product link, photo or clip. Some templates need a few extra product angles. 2mv handles the prompts, script and edit. You can still change individual shots in Canvas.'],
 ['How does 2mv choose a reference?','2mv looks for videos in your niche on TikTok, Reels and Shorts. Its agents compare opening shots, pacing and endings to find a format that fits your product.</p><p class="inspo">Inspiration for the 2mv demo</p><p class="inspo"><a target="_blank" rel="noopener noreferrer" href="https://www.gatewayengineers.com/story/duck-wars/">Duck Wars</a> · <a target="_blank" rel="noopener noreferrer" href="https://www.tiktok.com/@kendallkiper/video/7085079611427736878">Kendall Kiper’s vacation clip</a>'],
 ['Does 2mv copy the original video?','2mv adapts the storytelling technique and writes a new script for your product. For example, the camera move that reveals a city in one clip reveals a bathtub in the demo.'],
 ['Can I manage multiple brands?','Yes. 2mv keeps each brand’s references, videos and results in a separate project.'],
 ['Who publishes my video?','2mv delivers a finished MP4. You choose when to post it on TikTok, Instagram Reels or YouTube Shorts. Account management and posting are separate services.'],
 ['Will every video go viral?','No one can guarantee that. 2mv helps you test different hooks and compare how long viewers watch. Use those results to decide what to try next.'],
 ['How do credits work?','2mv gives you free credits to start. Scripts and video generation use credits. The amount depends on the production options you choose.']
]
export const reels: Reel[] = [
 [2,"the zoom","Start close enough to hide the setting. Then pull back until the whole scene changes.","-4"],
 [10,"pet care","Start at grass level. Let the dog run straight into the lens.","-8"],
 [9,"streetwear","Keep the camera fixed. Pass the headphones on the beat to bring the next person into focus.","-4"],
 [12,"food","Keep the camera still. Let a new lunch land in the same spot on every cut."],
 [11,"retail","Put the camera in the cart so the viewer goes shopping with you."],
 [13,"wellness","Move from a wide shot of the desk to an extreme close-up of the eye.","-4"],
 [7,"sport","Cut from the track to the runner’s face just before the start."],
 [3,"on set","Use the clap of the slate to cut from rehearsal to the real take.","-4"],
 [5,"launch","Reveal one word at a time. Make each page turn part of the rhythm."],
 [8,"portrait","Cover the subject’s face with a newspaper. Drop it to introduce the person behind the story."]
]

/* ---- The screens added after Codex's page. Their sentences are the positioning document's own English. ---- */

/** the canvas that plays by itself, under "your video is ready to post" */
export const liveCanvas = {
  scene: 'board',
  eyebrow: '2mv canvas · live',
  title: 'every script is scored.',
  line: 'Only the strong ones move on.',
  still: 'board-first.jpg',
  narrow: 'board-drawer.jpg',
  alt: 'The 2mv canvas: a video card wired to three ideas, three hooks and a script with a score.',
  frameTitle: 'The 2mv canvas playing by itself: a video, its ideas, hooks, script and shot list on one board'
};

/** "built to go viral, not just to look good." */
export const whyPoints: [point: string, line: string][] = [
  ['It starts from what’s working.', 'Every video is built on patterns from real hits, not a blank prompt.'],
  ['It copies the structure, not the surface.', 'Your video keeps what made the original work, with your product and your story.'],
  ['It gets smarter with every post.', 'Your results shape what the team makes next.']
];

/** "one video, many uses." */
export const uses: [verb: string, line: string][] = [
  ['post it.', 'Organically on TikTok, Reels, and Shorts.'],
  ['boost it.', 'As ad creative once it proves itself.'],
  ['brief with it.', 'Send it to creators and UGC partners as a template.']
];

/** Use cases on the canvas: the audience as its headline names it, and the cards that audience gets.
    Its sentence is the audience's own headline (`audiences`), lowercased. */
export type CanvasCard = 'pattern' | 'hooks' | 'script' | 'shots' | 'video';
export const canvasAudiences: [name: string, cards: CanvasCard[]][] = [
  ['creators', ['video']],
  ['small brands', ['pattern', 'video']],
  ['brand teams', ['script']],
  ['agencies', ['script', 'video']],
  ['growth teams', ['pattern', 'hooks']],
  ['UGC managers', ['script', 'shots']]
];

/** "other tools make videos. 2mv makes videos that perform." Each row: the question, then one answer per tool.
    Put into English from the document's table; check against the document before it goes live. */
export const versus = {
  tools: ['2mv', 'Higgsfield', 'Creatify', 'Virlo'],
  rows: [
    ['starts from', 'Your product link.', 'Your prompt, a template you pick or a reference video you bring.', 'A product link and competitor ads.', 'Keywords and niche search.'],
    ['who decides what to make', 'The system, from what is going viral now.', 'You.', 'The agent, for ads.', 'You.'],
    ['optimized for', 'Organic reach.', 'Visual and creative quality.', 'Ad performance.', 'Insights and trend discovery.'],
    ['delivers a finished video', 'Yes, with the research report, the plan and the scripts.', 'Yes, along with assets.', 'Yes: finished ads, ready to launch.', 'No: breakdowns, scripts and briefs.'],
    ['what you do', 'Paste a link. Some templates need a few product photos.', 'Come up with the idea, write prompts, iterate.', 'Set the ad goal and budget.', 'Decide what to make, then make it yourself.']
  ],
  asOf: 'Competitor information as of December 2026.'
};

/** the six figures after "hours", by their canvas names */
export const hoursCrew = ['decode-expert', 'fact-checker', 'brain', 'script-writer', 'shoot-coach', 'critic'];

/** the names round the canvas table of "your video, shot by shot": name, dot colour, where it stands */
export const tableNames: [name: string, dot: string, place: Record<string, string>][] = [
  ['Shoot Coach', '#f2b233', { right: '93.6%', top: '36%' }],
  ['The Brain', '#b7a2f4', { right: '76.4%', top: '16%' }],
  ['Fact Checker', '#e6d3b4', { left: '76.4%', top: '16%' }],
  ['Material Sorter', '#f0703a', { left: '28.5%', top: '83.2%', translate: '-50% 0' }],
  ['Reviewer', '#4b86f2', { left: '84.6%', top: '58.4%' }],
  ['Decode Reader', '#86cf93', { left: '71.5%', top: '83.2%', translate: '-50% 0' }]
];
