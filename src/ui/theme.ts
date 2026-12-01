/**
 * Design tokens. The neutrals and status colors match the Meridian demo on
 * aycit.org; each storefront adds its own accent (see data/facilities.ts).
 */
import { useAppState } from '@/state/store';
import { getFacility } from '@/data/facilities';

export const colors = {
  paper: '#FBFAF7',
  paper2: '#F4F2EC',
  card: '#FFFFFF',
  ink: '#16211F',
  slate: '#5C6866',
  rule: '#E8E4DB',
  rule2: '#D5D0C4',

  teal: '#2D5D55',
  tealSoft: '#E7F0ED',

  go: '#237A52',
  goSoft: '#E3F3EA',
  amber: '#8C5F12',
  amberSoft: '#FDF3DC',
  coral: '#A63D27',
  coralSoft: '#FCE9E4',
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { sm: 10, md: 14, lg: 18, pill: 999 } as const;

export const type = {
  title: { fontSize: 28, lineHeight: 34, fontWeight: '700' },
  heading: { fontSize: 20, lineHeight: 26, fontWeight: '700' },
  body: { fontSize: 16, lineHeight: 23, fontWeight: '400' },
  bodyStrong: { fontSize: 16, lineHeight: 23, fontWeight: '600' },
  small: { fontSize: 14, lineHeight: 20, fontWeight: '400' },
  label: { fontSize: 12.5, lineHeight: 16, fontWeight: '700', letterSpacing: 0.9, textTransform: 'uppercase' },
} as const;

/** The current storefront's accent, falling back to Meridian teal. */
export function useAccent(): { accent: string; accentSoft: string } {
  const { facilityId } = useAppState();
  const facility = getFacility(facilityId);
  return { accent: facility?.accent ?? colors.teal, accentSoft: facility?.accentSoft ?? colors.tealSoft };
}
