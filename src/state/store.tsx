/**
 * App state: one reducer, shared through context, saved on the device with
 * AsyncStorage so the demo survives a restart. There is no backend yet.
 * When one exists, the reducer actions map one-to-one onto API calls.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useReducer, type Dispatch, type ReactNode } from 'react';

import { getFacility } from '@/data/facilities';
import {
  DELIVERY_STEPS,
  REFILL_STEPS,
  seedFor,
  type Appointment,
  type BarrierId,
  type Dose,
  type FormItem,
  type Medication,
  type MissReasonId,
  type PlanItem,
  type RefillRequest,
  type TestResult,
} from '@/data/seed';

/* v2 added results, care plans and forms; a v1 save is left behind rather than mixed in. */
const STORAGE_KEY = 'meridian.demo.v2';

export interface BarrierReport {
  ids: BarrierId[];
  note: string;
}

export interface AppState {
  /** False until saved state has been read from the device. */
  hydrated: boolean;
  facilityId: string | null;
  meds: Medication[];
  doses: Dose[];
  refills: RefillRequest[];
  refillReminder: { on: boolean; leadDays: number };
  appointments: Appointment[];
  deliveryStep: number;
  barrierReports: BarrierReport[];
  results: TestResult[];
  plan: PlanItem[];
  /** Today's how-are-you check-in, 1 (rough) to 5 (great). */
  checkin: number | null;
  forms: FormItem[];
  nextId: number;
}

export type Action =
  | { type: 'hydrate'; saved: Partial<AppState> | null }
  | { type: 'setFacility'; facilityId: string | null }
  | { type: 'takeDose'; doseId: string; at: string }
  | { type: 'undoDose'; doseId: string }
  | { type: 'missDose'; doseId: string; reason: MissReasonId; note: string; shared: boolean }
  | { type: 'requestRefill'; medId: string; method: RefillRequest['method'] }
  | { type: 'advanceRefill'; refillId: string }
  | { type: 'setRefillReminder'; on?: boolean; leadDays?: number }
  | { type: 'requestAppointment'; reason: string; when: string }
  | { type: 'advanceDelivery' }
  | { type: 'reportBarriers'; ids: BarrierId[]; note: string }
  | { type: 'viewResult'; resultId: string }
  | { type: 'togglePlanItem'; itemId: string }
  | { type: 'setCheckin'; value: number }
  | { type: 'completeForm'; formId: string }
  | { type: 'reset' };

function initialState(): AppState {
  return {
    hydrated: false,
    facilityId: null,
    meds: [],
    doses: [],
    refills: [],
    refillReminder: { on: true, leadDays: 7 },
    appointments: [],
    deliveryStep: 1,
    barrierReports: [],
    results: [],
    plan: [],
    checkin: null,
    forms: [],
    nextId: 1,
  };
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'hydrate':
      return { ...state, ...(action.saved ?? {}), hydrated: true };

    case 'setFacility': {
      /* choosing a storefront loads that facility type's demo account */
      const facility = getFacility(action.facilityId);
      if (!facility) return { ...state, facilityId: null };
      return { ...initialState(), hydrated: true, facilityId: facility.id, ...seedFor(facility.type) };
    }

    case 'takeDose':
      return {
        ...state,
        doses: state.doses.map((d) =>
          d.id === action.doseId ? { id: d.id, medId: d.medId, time: d.time, status: 'taken', takenAt: action.at } : d,
        ),
      };

    case 'undoDose':
      return {
        ...state,
        doses: state.doses.map((d) => (d.id === action.doseId ? { id: d.id, medId: d.medId, time: d.time, status: 'due' } : d)),
      };

    case 'missDose':
      return {
        ...state,
        doses: state.doses.map((d) =>
          d.id === action.doseId
            ? { id: d.id, medId: d.medId, time: d.time, status: 'missed', reason: action.reason, note: action.note, shared: action.shared }
            : d,
        ),
      };

    case 'requestRefill': {
      if (state.refills.some((r) => r.medId === action.medId && r.step < REFILL_STEPS.length - 1)) return state;
      return {
        ...state,
        refills: [{ id: `r${state.nextId}`, medId: action.medId, method: action.method, step: 0 }, ...state.refills],
        nextId: state.nextId + 1,
      };
    }

    case 'advanceRefill': {
      const last = REFILL_STEPS.length - 1;
      const target = state.refills.find((r) => r.id === action.refillId);
      if (!target || target.step >= last) return state;
      const done = target.step + 1 === last;
      return {
        ...state,
        refills: state.refills.map((r) => (r.id === action.refillId ? { ...r, step: r.step + 1 } : r)),
        /* a completed refill tops the supply back up */
        meds: done
          ? state.meds.map((m) =>
              m.id === target.medId
                ? { ...m, supplyDays: m.supplyDays + 30, refillsLeft: Math.max(0, m.refillsLeft - 1), lastFilledDaysAgo: 0 }
                : m,
            )
          : state.meds,
      };
    }

    case 'setRefillReminder':
      return {
        ...state,
        refillReminder: {
          on: action.on ?? state.refillReminder.on,
          leadDays: action.leadDays ?? state.refillReminder.leadDays,
        },
      };

    case 'requestAppointment':
      return {
        ...state,
        appointments: [
          ...state.appointments,
          { id: `a${state.nextId + 100}`, reason: action.reason, when: action.when, status: 'requested' },
        ],
        nextId: state.nextId + 1,
      };

    case 'advanceDelivery':
      return { ...state, deliveryStep: (state.deliveryStep + 1) % DELIVERY_STEPS.length };

    case 'reportBarriers':
      return { ...state, barrierReports: [...state.barrierReports, { ids: action.ids, note: action.note }] };

    case 'viewResult':
      return { ...state, results: state.results.map((r) => (r.id === action.resultId ? { ...r, viewed: true } : r)) };

    case 'togglePlanItem':
      return { ...state, plan: state.plan.map((i) => (i.id === action.itemId ? { ...i, done: !i.done } : i)) };

    case 'setCheckin':
      return { ...state, checkin: action.value };

    case 'completeForm':
      return { ...state, forms: state.forms.map((f) => (f.id === action.formId ? { ...f, done: true } : f)) };

    case 'reset':
      return { ...initialState(), hydrated: true };
  }
}

const StateContext = createContext<AppState | null>(null);
const DispatchContext = createContext<Dispatch<Action> | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);

  /* read saved state once */
  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => (raw ? (JSON.parse(raw) as Partial<AppState>) : null))
      .catch(() => null)
      .then((saved) => {
        if (!cancelled) dispatch({ type: 'hydrate', saved });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  /* save after every change, once the saved copy has been read */
  useEffect(() => {
    if (!state.hydrated) return;
    const { hydrated: _hydrated, ...toSave } = state;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(toSave)).catch(() => {
      /* storage can be unavailable (private browsing); the app still works for the session */
    });
  }, [state]);

  return (
    <StateContext.Provider value={state}>
      <DispatchContext.Provider value={dispatch}>{children}</DispatchContext.Provider>
    </StateContext.Provider>
  );
}

export function useAppState(): AppState {
  const state = useContext(StateContext);
  if (!state) throw new Error('useAppState must be used inside AppStateProvider');
  return state;
}

export function useDispatch(): Dispatch<Action> {
  const dispatch = useContext(DispatchContext);
  if (!dispatch) throw new Error('useDispatch must be used inside AppStateProvider');
  return dispatch;
}

/* ---------- derived values ---------- */

export function adherence(doses: Dose[]): { taken: number; total: number; percent: number } {
  const taken = doses.filter((d) => d.status === 'taken').length;
  const total = doses.length;
  return { taken, total, percent: total ? Math.round((taken / total) * 100) : 0 };
}

export function planProgress(plan: PlanItem[]): { done: number; total: number; percent: number } {
  const done = plan.filter((i) => i.done).length;
  return { done, total: plan.length, percent: plan.length ? Math.round((done / plan.length) * 100) : 0 };
}

export function openRefill(state: AppState, medId: string): RefillRequest | undefined {
  return state.refills.find((r) => r.medId === medId && r.step < REFILL_STEPS.length - 1);
}

/** Medications inside the reminder window that have no refill in progress, lowest supply first. */
export function refillsDue(state: AppState): Medication[] {
  if (!state.refillReminder.on) return [];
  return state.meds
    .filter((m) => m.supplyDays <= state.refillReminder.leadDays && !openRefill(state, m.id))
    .sort((a, b) => a.supplyDays - b.supplyDays);
}
