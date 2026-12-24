/**
 * Bespoke Indian folk-culture SVG illustrations inspired by Rangoli/Kolam mandalas,
 * Warli geometric figures, Madhubani symmetry, and glowing earthen diyas.
 */

export function HeroMandalaIllustration() {
  return (
    <svg
      viewBox="0 0 320 320"
      width="100%"
      height="100%"
      style={{ maxWidth: '300px', display: 'block' }}
      role="img"
      aria-label="Illuminated Rangoli mandala and earthen diya folk illustration"
    >
      <defs>
        <radialGradient id="heroDiyaAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffd788" stopOpacity="0.65" />
          <stop offset="55%" stopColor="#e58d35" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#e58d35" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="heroGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffe5a3" />
          <stop offset="100%" stopColor="#e49434" />
        </linearGradient>
      </defs>

      {/* Ambient Diya Glow */}
      <circle cx="160" cy="160" r="145" fill="url(#heroDiyaAura)" className="anim-diya-pulse" />

      {/* Outer Rotating Kolam Ring */}
      <g className="anim-mandala-spin">
        <circle
          cx="160"
          cy="160"
          r="134"
          fill="none"
          stroke="rgba(255, 224, 178, 0.35)"
          strokeWidth="1.5"
          strokeDasharray="6 8"
        />
        {Array.from({ length: 12 }).map((_, idx) => {
          const angle = idx * 30;
          return (
            <g key={idx} transform={`rotate(${angle} 160 160)`}>
              <path
                d="M160 20 C168 34, 168 48, 160 56 C152 48, 152 34, 160 20 Z"
                fill="rgba(255, 214, 153, 0.22)"
                stroke="rgba(255, 224, 178, 0.55)"
                strokeWidth="1.2"
              />
              <circle cx="160" cy="13" r="3" fill="#ffd788" />
            </g>
          );
        })}
      </g>

      {/* Counter-rotating Inner Lotus & Diamond Lattice */}
      <g className="anim-mandala-reverse">
        <circle
          cx="160"
          cy="160"
          r="94"
          fill="none"
          stroke="rgba(255, 228, 184, 0.45)"
          strokeWidth="1.4"
        />
        {Array.from({ length: 8 }).map((_, idx) => {
          const angle = idx * 45;
          return (
            <g key={idx} transform={`rotate(${angle} 160 160)`}>
              <polygon
                points="160,72 170,92 160,104 150,92"
                fill="rgba(232, 119, 86, 0.34)"
                stroke="url(#heroGold)"
                strokeWidth="1.2"
              />
            </g>
          );
        })}
      </g>

      {/* Central Stage Arch & Diya Motif */}
      <circle
        cx="160"
        cy="160"
        r="56"
        fill="rgba(35, 18, 14, 0.72)"
        stroke="url(#heroGold)"
        strokeWidth="2"
      />

      {/* Glowing Flame */}
      <path
        d="M160 116 C171 132, 172 146, 160 155 C148 146, 149 132, 160 116 Z"
        fill="#ffd788"
        className="anim-diya-pulse"
      />
      <path
        d="M160 127 C165 136, 165 144, 160 149 C155 144, 155 136, 160 127 Z"
        fill="#fff8e3"
      />

      {/* Terracotta Diya Bowl */}
      <path
        d="M126 160 C128 184, 144 196, 160 196 C176 196, 192 184, 194 160 C180 168, 140 168, 126 160 Z"
        fill="#d86c3b"
        stroke="#ffe1a8"
        strokeWidth="1.5"
      />
      <path d="M144 196 L176 196" stroke="#ffe1a8" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Category-tailored miniature Indian folk artwork banner for FolkFormCard & FolkDetailPage
 */
export function CategoryIllustration({ category = 'Dance', accentColor = '#b84a2c' }) {
  const safeAccent = accentColor || '#b84a2c';

  return (
    <div
      className="card-illustration-banner"
      style={{
        background: `linear-gradient(120deg, ${safeAccent}22 0%, ${safeAccent}0b 62%, transparent 100%)`,
      }}
      aria-hidden="true"
    >
      {/* Left decorative Warli/Alpona geometric border */}
      <svg width="160" height="68" viewBox="0 0 160 68" fill="none">
        <circle cx="34" cy="34" r="24" stroke={safeAccent} strokeOpacity="0.35" strokeWidth="1.5" strokeDasharray="4 4" />
        <circle cx="34" cy="34" r="15" fill={safeAccent} fillOpacity="0.16" stroke={safeAccent} strokeWidth="1.4" />
        {category === 'Theatre & Mask' && (
          <g stroke={safeAccent} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M24 28l5-6 5 3 5-3 5 6c0 9-4.5 16-10 16s-10-7-10-16z" fill={safeAccent} fillOpacity="0.15" />
            <path d="M29 33h3M36 33h3M31 39c2 1.4 4 1.4 6 0" />
          </g>
        )}
        {category === 'Percussion Ensemble' && (
          <g stroke={safeAccent} strokeWidth="1.6" strokeLinecap="round">
            <ellipse cx="25" cy="34" rx="3.5" ry="9" fill={safeAccent} fillOpacity="0.15" />
            <ellipse cx="43" cy="34" rx="3.5" ry="9" fill={safeAccent} fillOpacity="0.15" />
            <path d="M25 25h18M25 43h18M29 26l10 16M39 26L29 42" />
          </g>
        )}
        {category === 'Music & Storytelling' && (
          <g stroke={safeAccent} strokeWidth="1.6" strokeLinecap="round">
            <circle cx="34" cy="40" r="7" fill={safeAccent} fillOpacity="0.18" />
            <path d="M34 33V17M31 17h6M34 21v19" />
            <path d="M48 25c4 2 4 16 0 18" strokeOpacity="0.65" />
          </g>
        )}
        {category === 'Ritual & Processional' && (
          <g stroke={safeAccent} strokeWidth="1.6" strokeLinecap="round">
            <path d="M34 19c2.5 3.5 3 6 0 9-3-3-2.5-5.5 0-9z" fill={safeAccent} fillOpacity="0.35" />
            <path d="M22 33c1 6 5.5 10 12 10s11-4 12-10c-4 2-8 2.5-12 2.5S26 35 22 33z" fill={safeAccent} fillOpacity="0.15" />
          </g>
        )}
        {(category === 'Dance' ||
          !['Theatre & Mask', 'Percussion Ensemble', 'Music & Storytelling', 'Ritual & Processional'].includes(category)) && (
          <g stroke={safeAccent} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="34" cy="23" r="3" fill={safeAccent} fillOpacity="0.25" />
            <path d="M26 32c3-4 13-4 16 0M28 32l-3 11h18l-3-11M29 43l-2 6M39 43l2 6" />
          </g>
        )}

        {/* Flowing rhythmic sound/rangoli dots */}
        <path
          d="M72 34 Q90 16, 108 34 T144 34"
          stroke={safeAccent}
          strokeOpacity="0.35"
          strokeWidth="1.6"
          fill="none"
        />
        <circle cx="90" cy="25" r="2.2" fill={safeAccent} fillOpacity="0.45" />
        <circle cx="126" cy="43" r="2.2" fill={safeAccent} fillOpacity="0.45" />
      </svg>

      {/* Right subtle rangoli lotus motif */}
      <svg width="70" height="70" viewBox="0 0 70 70" fill="none" style={{ opacity: 0.4 }}>
        <circle cx="35" cy="35" r="26" stroke={safeAccent} strokeWidth="1.2" strokeDasharray="3 5" />
        <polygon points="35,13 42,27 35,35 28,27" fill={safeAccent} fillOpacity="0.25" />
        <polygon points="35,57 42,43 35,35 28,43" fill={safeAccent} fillOpacity="0.25" />
        <polygon points="13,35 27,28 35,35 27,42" fill={safeAccent} fillOpacity="0.25" />
        <polygon points="57,35 43,28 35,35 43,42" fill={safeAccent} fillOpacity="0.25" />
      </svg>
    </div>
  );
}

/**
 * Empty state & 404 illustration — Folk archway with flute and earthen lamp
 */
export function EmptyStateIllustration() {
  return (
    <svg
      width="160"
      height="120"
      viewBox="0 0 160 120"
      fill="none"
      style={{ margin: '0 auto 0.75rem', display: 'block' }}
      aria-hidden="true"
    >
      {/* Archway (Jharokha) */}
      <path
        d="M32 104V54C32 32 54 18 80 18C106 18 128 32 128 54V104"
        stroke="var(--md-sys-color-outline)"
        strokeWidth="2"
        strokeDasharray="5 4"
      />
      <path
        d="M44 104V58C44 41 60 30 80 30C100 30 116 41 116 58V104"
        fill="var(--md-sys-color-surface-container)"
        stroke="var(--md-sys-color-outline-variant)"
        strokeWidth="1.5"
      />
      {/* Resting Diya */}
      <path
        d="M80 48C84 53 84 58 80 62C76 58 76 53 80 48Z"
        fill="var(--brand-saffron)"
        className="anim-diya-pulse"
      />
      <path
        d="M60 68C62 79 70 86 80 86C90 86 98 79 100 68C91 72 69 72 60 68Z"
        fill="var(--brand-terracotta)"
        fillOpacity="0.85"
      />
      {/* Stage Floor */}
      <line
        x1="20"
        y1="104"
        x2="140"
        y2="104"
        stroke="var(--md-sys-color-outline)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Alpona / Kolam geometric border divider between sections
 */
export function FolkBorderDivider() {
  return (
    <div className="folk-divider" aria-hidden="true">
      <svg width="260" height="20" viewBox="0 0 260 20" fill="none">
        <line x1="0" y1="10" x2="98" y2="10" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" />
        <polygon points="112,10 119,4 126,10 119,16" stroke="currentColor" strokeWidth="1.3" />
        <circle cx="130" cy="10" r="3" fill="var(--brand-terracotta)" />
        <polygon points="134,10 141,4 148,10 141,16" stroke="currentColor" strokeWidth="1.3" />
        <line x1="162" y1="10" x2="260" y2="10" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" />
      </svg>
    </div>
  );
}
