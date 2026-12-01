import type { FacilityType } from './facilities';

/**
 * Demo data. Everything in the app runs on this until a backend exists.
 * No real patient information is used anywhere.
 */

export interface Medication {
  id: string;
  name: string;
  strength: string;
  condition: string;
  color: string;
  /** Days of supply on hand. */
  supplyDays: number;
  refillsLeft: number;
  /** Days ago the prescription was last filled. */
  lastFilledDaysAgo: number;
}

export type DoseStatus = 'due' | 'taken' | 'missed';

export interface Dose {
  id: string;
  medId: string;
  time: string;
  status: DoseStatus;
  takenAt?: string;
  reason?: MissReasonId;
  note?: string;
  shared?: boolean;
}

export const MISS_REASONS = [
  { id: 'forgot', label: 'I forgot' },
  { id: 'ranout', label: 'I ran out' },
  { id: 'sidefx', label: 'Side effects' },
  { id: 'cost', label: 'Cost' },
  { id: 'away', label: "Didn't have it with me" },
  { id: 'form', label: 'Hard to take' },
  { id: 'noneed', label: "Felt I didn't need it" },
  { id: 'other', label: 'Something else' },
] as const;
export type MissReasonId = (typeof MISS_REASONS)[number]['id'];

export const BARRIERS = [
  { id: 'forget', label: 'I forget doses' },
  { id: 'cost', label: 'Cost is a problem' },
  { id: 'sidefx', label: 'Side effects bother me' },
  { id: 'form', label: 'Hard to take' },
  { id: 'how', label: "I'm not sure how or when to take it" },
  { id: 'access', label: 'Getting there is hard' },
  { id: 'ranout', label: 'I run out before my refill' },
  { id: 'many', label: 'Too many medications to track' },
] as const;
export type BarrierId = (typeof BARRIERS)[number]['id'];

export interface RefillRequest {
  id: string;
  medId: string;
  method: 'pickup' | 'delivery';
  /** 0 received, 1 being filled, 2 ready. */
  step: number;
}
export const REFILL_STEPS = ['Received', 'Being filled', 'Ready'] as const;

export interface Appointment {
  id: string;
  reason: string;
  when: string;
  status: 'confirmed' | 'requested';
}

export const DELIVERY_STEPS = ['Packed', 'Picked up', 'On the way', 'Delivered'] as const;

/** A lab, imaging or exam result the care team has released. */
export interface TestResult {
  id: string;
  name: string;
  daysAgo: number;
  /** Plain-language summary written for the patient. */
  summary: string;
  /** 'review' means the care team will follow up. */
  flag: 'normal' | 'review';
  viewed: boolean;
}

/** Something the care team asked the patient to do each day. */
export interface PlanItem {
  id: string;
  title: string;
  detail: string;
  done: boolean;
}

/** A form to fill in, or a prep instruction to acknowledge, before the visit. */
export interface FormItem {
  id: string;
  kind: 'form' | 'prep';
  title: string;
  detail: string;
  minutes?: number;
  done: boolean;
}

/* ---------- demo accounts, one per facility type ---------- */

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "Tue, Nov 24" for a date some days from now. Built by hand so it reads the same on every device. */
export function dayLabel(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return `${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

/** The next n days the office is open (Monday to Friday), as offsets from today. */
export function nextWeekdays(n: number): number[] {
  const out: number[] = [];
  for (let i = 1; out.length < n; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    if (d.getDay() !== 0 && d.getDay() !== 6) out.push(i);
  }
  return out;
}

export interface Seed {
  meds: Medication[];
  doses: Dose[];
  appointments: Appointment[];
  results: TestResult[];
  plan: PlanItem[];
  forms: FormItem[];
}

const NONE: Pick<Seed, 'results' | 'plan' | 'forms'> = { results: [], plan: [], forms: [] };
const NO_MEDS: Pick<Seed, 'meds' | 'doses'> = { meds: [], doses: [] };
/** A confirmed appointment on the nth weekday from today. */
function booked(reason: string, nthWeekday: number, time: string): Appointment {
  return { id: 'a1', reason, when: `${dayLabel(nextWeekdays(nthWeekday)[nthWeekday - 1])} · ${time}`, status: 'confirmed' };
}

/** The same demo account the Meridian web demo on aycit.org uses. */
const PHARMACY_MEDS: Medication[] = [
  { id: 'levo', name: 'Levothyroxine', strength: '50 mcg', condition: 'Hypothyroidism', color: '#5B8DEF', supplyDays: 27, refillsLeft: 3, lastFilledDaysAgo: 3 },
  { id: 'omep', name: 'Omeprazole', strength: '20 mg', condition: 'Acid reflux', color: '#DE5F98', supplyDays: 14, refillsLeft: 2, lastFilledDaysAgo: 16 },
  { id: 'lisi', name: 'Lisinopril', strength: '10 mg', condition: 'Blood pressure', color: '#2D6A4F', supplyDays: 18, refillsLeft: 1, lastFilledDaysAgo: 12 },
  { id: 'metf', name: 'Metformin', strength: '500 mg', condition: 'Type 2 diabetes', color: '#9B7EDE', supplyDays: 21, refillsLeft: 4, lastFilledDaysAgo: 9 },
  { id: 'ator', name: 'Atorvastatin', strength: '20 mg', condition: 'Cholesterol', color: '#E2954A', supplyDays: 6, refillsLeft: 0, lastFilledDaysAgo: 24 },
];

export function seedFor(type: FacilityType): Seed {
  switch (type) {
    case 'pharmacy':
      return {
        meds: PHARMACY_MEDS,
        doses: [
          { id: 'd1', medId: 'levo', time: '7:00 AM', status: 'taken', takenAt: '7:05 AM' },
          { id: 'd2', medId: 'omep', time: '7:30 AM', status: 'due' },
          { id: 'd3', medId: 'lisi', time: '8:00 AM', status: 'taken', takenAt: '8:02 AM' },
          { id: 'd4', medId: 'metf', time: '8:00 AM', status: 'due' },
          { id: 'd5', medId: 'metf', time: '6:00 PM', status: 'due' },
          { id: 'd6', medId: 'ator', time: '9:00 PM', status: 'due' },
        ],
        appointments: [],
        ...NONE,
      };
    case 'clinic':
      return {
        meds: PHARMACY_MEDS.filter((m) => ['lisi', 'metf', 'ator'].includes(m.id)),
        doses: [
          { id: 'd1', medId: 'lisi', time: '8:00 AM', status: 'taken', takenAt: '8:02 AM' },
          { id: 'd2', medId: 'metf', time: '8:00 AM', status: 'due' },
          { id: 'd3', medId: 'metf', time: '6:00 PM', status: 'due' },
          { id: 'd4', medId: 'ator', time: '9:00 PM', status: 'due' },
        ],
        appointments: [{ id: 'a1', reason: 'Follow-up', when: `${dayLabel(nextWeekdays(6)[5])} · 10:30 AM`, status: 'confirmed' }],
        ...NONE,
      };
    case 'dental':
      return {
        meds: [
          { id: 'rinse', name: 'Antibacterial mouth rinse', strength: '15 mL', condition: 'After your procedure', color: '#5B8DEF', supplyDays: 10, refillsLeft: 0, lastFilledDaysAgo: 2 },
          { id: 'ibu', name: 'Ibuprofen', strength: '400 mg', condition: 'For soreness, as directed', color: '#E2954A', supplyDays: 5, refillsLeft: 0, lastFilledDaysAgo: 2 },
        ],
        doses: [
          { id: 'd1', medId: 'rinse', time: '8:00 AM', status: 'taken', takenAt: '8:10 AM' },
          { id: 'd2', medId: 'ibu', time: '12:00 PM', status: 'due' },
          { id: 'd3', medId: 'rinse', time: '8:00 PM', status: 'due' },
        ],
        appointments: [{ id: 'a1', reason: 'Check-up and cleaning', when: `${dayLabel(nextWeekdays(10)[9])} · 2:00 PM`, status: 'confirmed' }],
        ...NONE,
      };
    case 'urgent-care':
      return {
        meds: [
          { id: 'amox', name: 'Amoxicillin', strength: '500 mg', condition: '7-day course, day 2', color: '#DE5F98', supplyDays: 6, refillsLeft: 0, lastFilledDaysAgo: 1 },
        ],
        doses: [
          { id: 'd1', medId: 'amox', time: '8:00 AM', status: 'taken', takenAt: '8:15 AM' },
          { id: 'd2', medId: 'amox', time: '2:00 PM', status: 'due' },
          { id: 'd3', medId: 'amox', time: '8:00 PM', status: 'due' },
        ],
        appointments: [],
        ...NONE,
      };
    case 'hospital':
      return {
        ...NO_MEDS,
        appointments: [booked('Cardiology follow-up', 4, '10:00 AM')],
        results: [
          { id: 'r1', name: 'Echocardiogram', daysAgo: 2, flag: 'normal', viewed: false, summary: 'Your heart is pumping normally. Your cardiologist will go over the details at your follow-up.' },
          { id: 'r2', name: 'Basic metabolic panel', daysAgo: 2, flag: 'review', viewed: false, summary: 'Potassium is slightly low. Your care team has been told and may adjust one of your medicines.' },
          { id: 'r3', name: 'Chest X-ray', daysAgo: 5, flag: 'normal', viewed: true, summary: 'Clear. No signs of fluid or infection.' },
        ],
        plan: [
          { id: 'p1', title: 'Walk 10 minutes', detail: 'Three times today, at an easy pace', done: true },
          { id: 'p2', title: 'Weigh yourself each morning', detail: 'Call if you gain more than 3 pounds in two days', done: true },
          { id: 'p3', title: 'Low-salt meals', detail: 'Under 2,000 mg of sodium a day', done: false },
          { id: 'p4', title: 'Watch for swelling or shortness of breath', detail: 'Call the follow-up clinic if either gets worse', done: false },
        ],
        forms: [],
      };
    case 'specialist':
      return {
        ...NO_MEDS,
        appointments: [booked('New patient consult', 3, '2:15 PM')],
        results: [
          { id: 'r1', name: 'Lipid panel', daysAgo: 1, flag: 'review', viewed: false, summary: 'LDL cholesterol is 142 mg/dL, above the goal of 100. Your cardiologist will talk through next steps at your visit.' },
          { id: 'r2', name: 'ECG', daysAgo: 6, flag: 'normal', viewed: true, summary: 'Normal heart rhythm.' },
        ],
        plan: [],
        forms: [
          { id: 'f1', kind: 'form', title: 'Health history', detail: 'Conditions, surgeries and family history', minutes: 10, done: false },
          { id: 'f2', kind: 'form', title: 'Medication list', detail: 'Everything you take, including supplements', minutes: 5, done: false },
          { id: 'f3', kind: 'form', title: 'Insurance and consent', detail: 'Card details and treatment consent', minutes: 4, done: true },
        ],
      };
    case 'behavioral-health':
      return {
        ...NO_MEDS,
        appointments: [booked('Individual therapy', 2, '5:00 PM')],
        results: [],
        plan: [
          { id: 'p1', title: 'Breathing exercise', detail: '5 minutes, twice a day', done: true },
          { id: 'p2', title: 'Sleep log', detail: 'Bedtime, wake time and how rested you feel', done: false },
          { id: 'p3', title: 'Thought record', detail: 'One situation, the thought, and another way to see it', done: false },
        ],
        forms: [
          { id: 'f1', kind: 'form', title: 'Weekly check-in', detail: 'A few questions before your session', minutes: 3, done: false },
          { id: 'f2', kind: 'form', title: 'Release of information', detail: 'Who we may share updates with', minutes: 2, done: true },
        ],
      };
    case 'physical-therapy':
      return {
        ...NO_MEDS,
        appointments: [booked('Knee rehab', 3, '8:00 AM')],
        results: [],
        plan: [
          { id: 'p1', title: 'Quad sets', detail: 'Two sets of 10, hold each for 5 seconds', done: true },
          { id: 'p2', title: 'Heel slides', detail: 'Two sets of 10', done: true },
          { id: 'p3', title: 'Straight-leg raises', detail: 'Two sets of 10', done: false },
          { id: 'p4', title: 'Ice after exercise', detail: '15 minutes', done: false },
        ],
        forms: [{ id: 'f1', kind: 'form', title: 'Progress questionnaire', detail: 'How your knee has felt this week', minutes: 4, done: false }],
      };
    case 'vision':
      return {
        ...NO_MEDS,
        appointments: [booked('Annual eye exam', 5, '11:00 AM')],
        results: [
          { id: 'r1', name: 'Glasses and contact lens prescription', daysAgo: 3, flag: 'normal', viewed: false, summary: 'Right eye -2.25, left eye -2.00: slightly stronger than last year. Valid for two years.' },
        ],
        plan: [],
        forms: [
          { id: 'f1', kind: 'form', title: 'Vision history', detail: 'Glasses, contacts and eye conditions', minutes: 5, done: false },
          { id: 'f2', kind: 'form', title: 'Insurance', detail: 'Vision plan details', minutes: 3, done: true },
        ],
      };
    case 'lab-imaging':
      return {
        ...NO_MEDS,
        appointments: [booked('Fasting blood draw', 1, '7:30 AM')],
        results: [
          { id: 'r1', name: 'Complete blood count', daysAgo: 9, flag: 'normal', viewed: false, summary: 'All counts are in the normal range.' },
          { id: 'r2', name: 'Hemoglobin A1c', daysAgo: 9, flag: 'review', viewed: false, summary: 'A1c is 6.1%, in the prediabetes range. Your doctor has the result and will follow up.' },
          { id: 'r3', name: 'Lipid panel', daysAgo: 9, flag: 'normal', viewed: false, summary: 'Cholesterol and triglycerides are in the normal range.' },
        ],
        plan: [],
        forms: [
          { id: 'f1', kind: 'prep', title: 'Fast for 8 hours', detail: 'Water is fine. Take your usual medicines unless told otherwise.', done: false },
          { id: 'f2', kind: 'prep', title: 'Bring your ID and the order', detail: 'Paper or on your phone', done: false },
          { id: 'f3', kind: 'form', title: 'Registration and consent', detail: 'Contact details and consent to testing', minutes: 5, done: false },
        ],
      };
    case 'home-health':
      return {
        meds: PHARMACY_MEDS.filter((m) => ['levo', 'lisi', 'metf', 'ator'].includes(m.id)),
        doses: [
          { id: 'd1', medId: 'levo', time: '7:00 AM', status: 'taken', takenAt: '7:05 AM' },
          { id: 'd2', medId: 'lisi', time: '8:00 AM', status: 'taken', takenAt: '8:02 AM' },
          { id: 'd3', medId: 'metf', time: '8:00 AM', status: 'taken', takenAt: '8:04 AM' },
          { id: 'd4', medId: 'metf', time: '6:00 PM', status: 'due' },
          { id: 'd5', medId: 'ator', time: '9:00 PM', status: 'due' },
        ],
        appointments: [booked('Nurse visit at home', 1, '1 to 3 PM')],
        results: [],
        plan: [
          { id: 'p1', title: 'Check your blood pressure', detail: 'Morning, sitting down; write it in your log', done: true },
          { id: 'p2', title: 'Walk with your aide', detail: '10 minutes', done: false },
          { id: 'p3', title: 'Check your feet', detail: 'Look for cuts, redness or swelling', done: false },
        ],
        forms: [],
      };
  }
}

export function medLabel(med: Medication): string {
  return `${med.name} ${med.strength}`;
}
