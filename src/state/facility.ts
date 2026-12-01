import { getFacility, type Facility } from '@/data/facilities';

import { useAppState } from './store';

/** The storefront the patient chose, or null before they have chosen one. */
export function useFacility(): Facility | null {
  const { facilityId } = useAppState();
  return getFacility(facilityId);
}
