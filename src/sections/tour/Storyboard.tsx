import './storyboard.css';

const pencil = '#3b73ab';
const paper = '#fcfbf7';

// A single bent wire, drawn twice for an uneven graphite edge. The smaller
// clips use a heavier line so the two loops still read at phone size.
function Clip({ at, close = false }: { at: string; close?: boolean }) {
  return (
    <g transform={at}>
      <use href="#boardWire" transform="translate(7 8)" stroke="url(#boardHatch)" strokeWidth="19" />
      <use href="#boardWire" transform="rotate(-1.2) translate(-2 -1)" strokeWidth="17" opacity=".28" />
      <use href="#boardWire" strokeWidth={close ? 18 : 20} />
      <use href="#boardWire" stroke="#c6c7c5" strokeWidth="11" />
      <use href="#boardWire" transform="translate(-1.4 -1.3)" stroke={paper} strokeWidth="7" />
    </g>
  );
}

function Petals({ count = 10 }: { count?: number }) {
  return Array.from({ length: count }, (_, i) => (
    <Clip key={i} at={`rotate(${14 + i * 36}) translate(0 -89) scale(.315 .35)`} />
  ));
}

function Pin() {
  return (
    <g>
      <path d="M-33 3C-33-41 32-45 35-1Q36 33 1 34C-18 35-31 23-33 3Z" fill={paper} strokeWidth="4.6" />
      <path d="M-29 11Q18 30 26-22C41 8 25 35-2 33Q-22 31-29 11" stroke="none" fill="url(#boardHatch)" />
      <path d="M-21-4Q-19-17-6-20M-23 5L-23 3M26 7Q23 21 7 26" strokeWidth="3" />
    </g>
  );
}

export default function Storyboard() {
  return (
    <svg className="clipStoryboard" viewBox="0 0 300 540" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <path id="boardWire" strokeLinecap="butt" d="M-49-49L-50 78C-51 146 50 146 50 80L49-90C49-144-31-143-31-91L-32 62C-32 105 29 106 29 63L30-51" />
        <pattern id="boardHatch" width="9" height="9" patternUnits="userSpaceOnUse">
          <path d="M-1 10L10-1M4 14L14 4M-5 5L5-5" strokeWidth="1.7" opacity=".62" />
        </pattern>
      </defs>
      <path d="M21 83L22 57H49M251 57H278V83M278 446V470H251M49 470H22V446" opacity=".42" strokeWidth="2" />

      <g className="boardShot current" role="img" aria-label="One paper clip spins in close-up.">
        <g transform="translate(147 253) rotate(23)" strokeWidth="1.6" opacity=".36">
          <path d="M-52-117L-48 126M51-136L50 143M-71-92L78-88M-80 83L80 80M-5-169L0 168" />
          <ellipse cy="82" rx="52" ry="51" transform="rotate(4)" />
          <ellipse cx="10" cy="-90" rx="42" ry="44" />
        </g>
        <path d="M55 429Q103 410 191 419L231 431Q145 447 55 429Z" fill="url(#boardHatch)" stroke="none" />
        <path d="M42 432Q132 421 249 430M92 438L194 433" opacity=".56" strokeWidth="1.8" />
        <Clip at="translate(147 253) rotate(23) scale(1.08)" close />
        <path d="M86 157L65 139M103 142L95 113M74 173L47 166" strokeWidth="4" />
        <g stroke={pencil} strokeWidth="4.8">
          <path d="M215 229C291 237 254 306 125 310Q38 310 40 275Q41 263 66 253" />
          <path d="M44 250L69 251L59 273" />
        </g>
      </g>

      <g className="boardShot" role="img" aria-label="Two more clips slide into place.">
        <path d="M16 137L186 316M44 102L39 170M272 187L141 319M205 285L274 269M77 157L69 225M99 136L97 175M269 248L219 264M84 315L23 328" opacity=".47" strokeWidth="2" />
        <Clip at="translate(151 229) rotate(27) scale(.77)" />
        <Clip at="translate(58 188) rotate(-8) scale(.54)" />
        <Clip at="translate(209 331) rotate(70) scale(.565)" />
        <path d="M91 356L80 377M111 357L116 389M126 338L138 348" strokeWidth="4" />
        <path d="M124 83Q105 113 109 145L98 130M109 145L121 125M263 391Q233 419 190 412L211 404M190 412L204 428" stroke={pencil} strokeWidth="5" />
      </g>

      <g className="boardShot" role="img" aria-label="The clips start forming a circle of petals.">
        <g transform="translate(143 258)">
          <g strokeWidth="1.8" opacity=".44">
            <circle r="132" /><circle cx="-2" cy="3" r="136" strokeDasharray="37 18 71 7" />
            <circle r="43" /><path d="M-167 6L162-4M-8-153L7 156" />
          </g>
          <Petals count={7} />
        </g>
        <Clip at="translate(61 118) rotate(-42) scale(.32 .35)" />
        <Clip at="translate(68 415) rotate(56) scale(.27 .31)" />
        <path d="M21 121L49 147M53 79L82 110M21 417L53 395M59 452L97 425" strokeWidth="2" opacity=".63" />
        <path d="M44 195Q18 225 32 276L18 260M32 276L40 254M147 412Q219 414 259 354L237 361M259 354L258 377" stroke={pencil} strokeWidth="4.5" />
      </g>

      <g className="boardShot" role="img" aria-label="A pushpin hovers above the open center.">
        <g transform="translate(150 323) scale(1.45 .81)">
          <circle r="43" strokeWidth="2" strokeDasharray="6 8" />
          <Petals />
        </g>
        <path d="M148 201L150 321M116 323L192 321" strokeWidth="1.8" strokeDasharray="10 10" opacity=".6" />
        <path d="M144 156L150 250L156 156Z" fill="#bcbec0" strokeWidth="3" />
        <g transform="translate(150 135) scale(1.43)"><Pin /></g>
        <path d="M63 140L80 155M74 119L87 124M232 93L212 110M233 122L219 129" strokeWidth="3.5" />
        <path d="M216 147Q224 181 205 207L205 183M205 207L225 196" stroke={pencil} strokeWidth="5" />
      </g>

      <g className="boardShot" role="img" aria-label="The paper clips and pushpin form a daisy.">
        <path d="M145 205Q200 334 144 472" strokeWidth="9" />
        <path d="M144 205Q198 334 143 472" stroke={paper} strokeWidth="3" />
        <Clip at="translate(204 349) rotate(44) scale(.29 .31)" />
        <Clip at="translate(118 401) rotate(-67) scale(.32 .35)" />
        <g transform="translate(148 204) scale(.94)">
          <Petals />
          <g transform="scale(1.35)"><Pin /></g>
        </g>
        <path d="M55 103L39 79M70 91L66 76M245 102L262 77M258 118L278 109M50 289L29 309M37 276L20 280" strokeWidth="3.5" />
        <path d="M91 473L218 468M129 480L191 475" strokeWidth="2" opacity=".46" />
      </g>
    </svg>
  );
}
