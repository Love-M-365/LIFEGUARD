// Christmas + New Year theme. Everything festive on the site reads from here and
// disappears by itself after SEASON_END. Update these dates (and the year) next December.
export const NEW_YEAR = new Date('2027-01-01T00:00:00+05:30');
const NEW_YEAR_COPY_FROM = new Date('2026-12-26T00:00:00+05:30');
const SEASON_END = new Date('2027-01-16T00:00:00+05:30');

export interface Season {
  emoji: string;
  greeting: string; // "Merry Christmas & Happy New Year 2027"
  name: string;     // used in "<name> gift", "<name> offer"
}

export function getSeason(now: Date = new Date()): Season | null {
  if (now >= SEASON_END) return null;
  if (now >= NEW_YEAR_COPY_FROM) {
    return { emoji: '🎆', greeting: 'Happy New Year 2027', name: 'New Year' };
  }
  return { emoji: '🎄', greeting: 'Merry Christmas & Happy New Year 2027', name: 'Christmas & New Year' };
}

export const SEASON = getSeason();
