import React from 'react';
import { SEASON } from '../season';

interface SeasonBarProps {
  onClaim: () => void;
}

const MESSAGES = [
  ...(SEASON
    ? [
        `${SEASON.emoji} ${SEASON.greeting} from Investment Nexa`,
        `🎁 ${SEASON.name} gifts worth up to ₹5,000 for our new policy holders*`,
      ]
    : []),
  '✨ Get your FREE personalised insurance plan in 2 minutes',
  '💰 Tax savings under 80C & 10(10D) with LIC plans',
];

const SeasonBar: React.FC<SeasonBarProps> = ({ onClaim }) => {
  // Repeated so the strip is always wider than the screen; the marquee moves by exactly half.
  const items = [...MESSAGES, ...MESSAGES, ...MESSAGES, ...MESSAGES];
  const colours = SEASON ? 'from-[#0b4d2c] via-[#b3122a] to-[#0b4d2c]' : 'from-[#001a38] via-[#0b2f63] to-[#001a38]';
  return (
    <button
      onClick={onClaim}
      className={`w-full bg-gradient-to-r ${colours} animate-gradient text-white overflow-hidden relative z-[61] block`}
      aria-label="Get your free insurance plan"
    >
      <div className="flex whitespace-nowrap animate-marquee py-2 w-max">
        {items.map((m, i) => (
          <span key={i} className="mx-10 text-xs sm:text-sm font-semibold tracking-wide">
            {m}
            <span className="ml-3 underline decoration-[#FFD56B] underline-offset-4 text-[#FFD56B]">Claim now →</span>
          </span>
        ))}
      </div>
    </button>
  );
};

export default SeasonBar;
