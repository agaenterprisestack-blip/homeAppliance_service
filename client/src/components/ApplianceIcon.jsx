const INK = '#231b4d';
const GLASS = '#3a3170';
const SHADE = '#e6e4f3';
const COOL = '#5bc0eb';

// Each drawing is 120 x 120. Classes starting with "anim-" are animated in styles.css.
const DRAWINGS = {
  ac: (
    <>
      <rect x="10" y="24" width="100" height="36" rx="10" fill="#fff" />
      <path d="M20 48h80" />
      <path d="M26 54h68" stroke={SHADE} />
      <circle cx="98" cy="35" r="3.5" fill="#2ecc71" stroke="none" />
      <g className="anim-air" stroke={COOL} fill="none">
        <path d="M32 70q6 8 0 16t0 16" />
        <path d="M60 70q6 8 0 16t0 16" />
        <path d="M88 70q6 8 0 16t0 16" />
      </g>
    </>
  ),
  refrigerator: (
    <>
      <rect x="32" y="8" width="56" height="104" rx="9" fill="#fff" />
      <path d="M32 44h56" />
      <path d="M42 20v14M42 54v26" strokeLinecap="round" />
      <rect x="62" y="56" width="16" height="12" rx="2" fill="#d81e5b" stroke="none" />
      <path className="anim-twinkle" d="M74 20l2.5 5.5L82 28l-5.5 2.5L74 36l-2.5-5.5L66 28l5.5-2.5z" fill={COOL} stroke="none" />
    </>
  ),
  'washing-machine': (
    <>
      <rect x="18" y="10" width="84" height="100" rx="9" fill="#fff" />
      <path d="M18 30h84" />
      <rect x="26" y="16" width="22" height="8" rx="2" fill={INK} stroke="none" />
      <circle cx="92" cy="20" r="3.5" fill="#ffc436" stroke="none" />
      <circle cx="60" cy="70" r="28" fill={SHADE} />
      <circle cx="60" cy="70" r="20" fill={GLASS} />
      <g className="anim-spin" fill="none" stroke={COOL} strokeLinecap="round">
        <path d="M46 72q7-7 14 0t14 0" />
        <circle cx="54" cy="61" r="2.5" fill="#fff" stroke="none" />
        <circle cx="68" cy="80" r="2" fill="#fff" stroke="none" />
      </g>
    </>
  ),
  tv: (
    <>
      <rect x="10" y="16" width="100" height="68" rx="7" fill={GLASS} />
      <g className="anim-glow" stroke="none">
        <path d="M18 76l26-26 16 15 12-10 28 21z" fill="#ffc436" />
        <circle cx="86" cy="34" r="7" fill="#fff" />
      </g>
      <path d="M44 100h32M60 84v16" strokeLinecap="round" />
    </>
  ),
  'water-purifier': (
    <>
      <rect x="34" y="8" width="52" height="78" rx="9" fill="#fff" />
      <rect x="43" y="18" width="34" height="38" rx="5" fill="#d8eef8" />
      <path d="M43 42q8.5-6 17 0t17 0v14H43z" fill={COOL} stroke="none" />
      <circle cx="60" cy="70" r="5" fill={INK} stroke="none" />
      <path d="M60 86v8" strokeLinecap="round" />
      <path className="anim-drop" d="M60 98q-5 7 0 10q5-3 0-10z" fill={COOL} stroke="none" />
    </>
  ),
  'water-heater': (
    <>
      <g className="anim-steam" fill="none" stroke="#b8b4d6" strokeLinecap="round">
        <path d="M48 18q-4-5 0-10" />
        <path d="M60 18q-4-5 0-10" />
        <path d="M72 18q-4-5 0-10" />
      </g>
      <rect x="34" y="24" width="52" height="78" rx="22" fill="#fff" />
      <circle cx="60" cy="74" r="11" fill={SHADE} />
      <path d="M60 74l6-6" strokeLinecap="round" />
      <circle className="anim-glow" cx="60" cy="42" r="4" fill="#d81e5b" stroke="none" />
      <path d="M48 102v10M72 102v10" strokeLinecap="round" />
    </>
  ),
  'chimney-hob': (
    <>
      <path d="M48 8h24v26l26 20v8H22v-8l26-20z" fill="#fff" />
      <path d="M22 54h76" />
      <g className="anim-steam" fill="none" stroke="#b8b4d6" strokeLinecap="round">
        <path d="M46 78q-4-5 0-10" />
        <path d="M74 78q-4-5 0-10" />
      </g>
      <g className="anim-flame" stroke="none">
        <path d="M46 98q-7-7 0-15q7 8 0 15z" fill="#ff8a3d" />
        <path d="M74 98q-7-7 0-15q7 8 0 15z" fill="#ff8a3d" />
      </g>
      <rect x="14" y="98" width="92" height="12" rx="4" fill={GLASS} />
    </>
  ),
  microwave: (
    <>
      <rect x="8" y="26" width="104" height="66" rx="8" fill="#fff" />
      <rect className="anim-glow" x="18" y="36" width="64" height="46" rx="4" fill="#ffd66b" stroke="none" />
      <rect x="18" y="36" width="64" height="46" rx="4" fill="none" />
      <ellipse cx="50" cy="72" rx="20" ry="4" fill="#fff" stroke="none" opacity=".7" />
      <path className="anim-turn" d="M40 70h20v-6a10 6 0 0 0-20 0z" fill="#d81e5b" stroke="none" />
      <rect x="90" y="38" width="14" height="10" rx="2" fill={INK} stroke="none" />
      <circle cx="97" cy="60" r="3.5" fill={SHADE} />
      <circle cx="97" cy="74" r="3.5" fill={SHADE} />
    </>
  ),
};

const FALLBACK = (
  <path d="M78 22a20 20 0 0 0-26 26L22 78a8 8 0 0 0 12 12l30-30a20 20 0 0 0 26-26l-12 12-10-2-2-10z" fill="#fff" strokeLinejoin="round" />
);

// Badges are drawn around (0, 0) and placed in the bottom-right corner of the appliance.
const BADGES = {
  check: {
    color: '#d81e5b',
    art: (
      <g className="anim-search" fill="none" stroke="#fff" strokeLinecap="round">
        <circle cx="-3" cy="-3" r="7.5" strokeWidth="3.5" />
        <path d="M3 3l7 7" strokeWidth="4" />
      </g>
    ),
  },
  repair: {
    color: INK,
    art: (
      <g className="anim-gear" fill="none" stroke="#ffc436">
        <circle r="9.5" strokeWidth="5" strokeDasharray="3.8 3.66" />
        <circle r="6" strokeWidth="3.5" />
      </g>
    ),
  },
  install: {
    color: '#1f8fcf',
    art: (
      <g className="anim-drill" fill="#fff" stroke="none">
        <rect x="-11" y="-8" width="14" height="9" rx="2" />
        <rect x="-8" y="0" width="6" height="10" rx="1.5" />
        <path d="M3 -5.5h9v3H3z" />
      </g>
    ),
  },
  clean: {
    color: '#ffc436',
    art: (
      <g fill="#fff" stroke="none">
        <path className="anim-twinkle" d="M-3 -12l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" />
        <path className="anim-twinkle late" d="M8 2l1.8 4.2L14 8l-4.2 1.8L8 14l-1.8-4.2L2 8l4.2-1.8z" />
      </g>
    ),
  },
  service: {
    color: '#2e9d5b',
    art: (
      // The animation sets its own transform, so it goes on a group inside the positioned one.
      <g transform="translate(-12.5 -12.5) scale(.22)">
        <path className="anim-rock" d="M78 22a20 20 0 0 0-26 26L22 78a8 8 0 0 0 12 12l30-30a20 20 0 0 0 26-26l-12 12-10-2-2-10z" fill="#fff" stroke="none" />
      </g>
    ),
  },
};

/** Which badge a job gets, from its name, such as "Fault check" or "Deep clean". */
export function jobKind(jobName) {
  if (/fault|check/i.test(jobName)) return 'check';
  if (/install|mount/i.test(jobName)) return 'install';
  if (/clean|descal|wash/i.test(jobName)) return 'clean';
  if (/refill|repair/i.test(jobName)) return 'repair';
  return 'service';
}

/**
 * A small animated drawing of an appliance, chosen by its service slug. Decorative only.
 * With `job`, a badge in the corner shows the kind of work: check, repair, install, clean or service.
 */
export default function ApplianceIcon({ slug, job }) {
  const badge = job && BADGES[jobKind(job)];
  return (
    <svg className="appliance-icon" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <g stroke={INK} strokeWidth="3.5" strokeLinejoin="round">{DRAWINGS[slug] ?? FALLBACK}</g>
      {badge && (
        <g transform="translate(90 90) scale(1.3)">
          <circle r="23" fill={badge.color} stroke="#fff" strokeWidth="3.5" />
          {badge.art}
        </g>
      )}
    </svg>
  );
}
