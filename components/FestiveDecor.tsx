import React from 'react';

const BULBS = ['#ff4d4d', '#ffd23f', '#3ddc84', '#4da6ff', '#ff8ad4'];

// String of twinkling bulbs hanging from the top edge of a section.
export const StringLights: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`absolute top-0 inset-x-0 h-14 overflow-hidden pointer-events-none flex ${className}`} aria-hidden>
    {Array.from({ length: 16 }).map((_, s) => (
      <svg key={s} viewBox="0 0 160 56" className="w-40 h-14 shrink-0">
        <path d="M0 2 Q80 44 160 2" fill="none" stroke="#0f5132" strokeWidth="2.5" />
        {[[20, 12], [60, 21], [100, 21], [140, 12]].map(([x, y], i) => {
          const c = BULBS[(s * 4 + i) % BULBS.length];
          return (
            <g key={x} className="animate-twinkle" style={{ animationDelay: `${((s * 4 + i) % 5) * 0.35}s` }}>
              <circle cx={x} cy={y + 11} r="11" fill={c} opacity=".25" />
              <rect x={x - 2.5} y={y} width="5" height="5" rx="1" fill="#d9d9d9" />
              <ellipse cx={x} cy={y + 11} rx="5" ry="7" fill={c} />
            </g>
          );
        })}
      </svg>
    ))}
  </div>
);

// Snow bank along the bottom edge of a section.
export const SnowDrift: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 1440 90" preserveAspectRatio="none" className={`absolute -bottom-px inset-x-0 w-full h-10 sm:h-16 pointer-events-none ${className}`} aria-hidden>
    <path d="M0 55 C180 10 330 70 520 45 S860 15 1040 48 1300 70 1440 30 V90 H0Z" fill="#cfe3f7" />
    <path d="M0 70 C200 35 380 85 600 62 S980 40 1160 66 1360 78 1440 55 V90 H0Z" fill="#fff" />
  </svg>
);

export const Sleigh: React.FC = () => (
  <div className="absolute top-16 left-0 w-full pointer-events-none animate-sleigh text-2xl sm:text-4xl whitespace-nowrap" aria-hidden>
    🦌🦌🦌🛷🎅
  </div>
);

const BAUBLES: [number, number][] = [
  [100, 62], [82, 88], [118, 92], [70, 122], [102, 118], [132, 128], [56, 164], [86, 158], [118, 164], [146, 168],
];

export const ChristmasTree: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 200 230" className={className} aria-hidden>
    <rect x="88" y="184" width="24" height="30" rx="3" fill="#6b3f1d" />
    <path d="M100 96 L172 188 H28Z" fill="#0d6b3a" />
    <path d="M100 58 L156 138 H44Z" fill="#128a4b" />
    <path d="M100 24 L140 90 H60Z" fill="#19a65b" />
    <path d="M70 90 Q100 104 134 84 M54 138 Q100 156 150 130 M36 186 Q100 200 164 178" fill="none" stroke="#FFD56B" strokeWidth="2.5" opacity=".8" />
    {BAUBLES.map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r="5.5" fill={BULBS[i % BULBS.length]} className="animate-twinkle" style={{ animationDelay: `${(i % 5) * 0.4}s` }} />
    ))}
    <path d="M100 4 l5.5 12 13 1.500 -9.700 8.800 2.700 12.800 -11.500 -6.500 -11.500 6.500 2.700 -12.800 -9.700 -8.800 13 -1.500Z" fill="#FFD56B" />
    <g>
      <rect x="22" y="196" width="34" height="28" rx="3" fill="#d62839" /><path d="M39 196v28M22 206h34" stroke="#FFD56B" strokeWidth="4" />
      <rect x="140" y="190" width="40" height="34" rx="3" fill="#1d5fa8" /><path d="M160 190v34M140 203h40" stroke="#fff" strokeWidth="4" />
    </g>
  </svg>
);

const BURSTS = [
  { left: '10%', top: '16%', c: '#FFD56B', d: 0 },
  { left: '87%', top: '12%', c: '#ff6b81', d: 0.9 },
  { left: '20%', top: '44%', c: '#7ee0a5', d: 1.8 },
  { left: '80%', top: '40%', c: '#8cc8ff', d: 2.6 },
];

export const Fireworks: React.FC = () => (
  <div className="absolute inset-0 pointer-events-none" aria-hidden>
    {BURSTS.map((b) => (
      <svg key={b.left} viewBox="-50 -50 100 100" className="absolute w-32 h-32 sm:w-48 sm:h-48 -translate-x-1/2 -translate-y-1/2" style={{ left: b.left, top: b.top }}>
        <g className="animate-firework" style={{ animationDelay: `${b.d}s` }}>
          {Array.from({ length: 14 }).map((_, i) => (
            <line key={i} x1="0" y1="-26" x2="0" y2="-44" stroke={b.c} strokeWidth="2" strokeLinecap="round" transform={`rotate(${(i * 360) / 14})`} />
          ))}
        </g>
      </svg>
    ))}
  </div>
);
