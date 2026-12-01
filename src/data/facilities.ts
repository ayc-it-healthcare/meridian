/**
 * The facility model.
 *
 * Meridian is one app with many storefronts. A storefront belongs to a
 * facility type, and the type decides which modules the patient sees and
 * what they are called. Adding a new kind of facility means one entry in
 * FACILITY_TYPES and a case in seedFor(); no screen needs to change.
 *
 * The aycit.org Meridian demo (MERIDIAN_FIELDS in site/site.js) mirrors
 * these types, names and labels. Change both together.
 */

export type ModuleId = 'appointments' | 'medications' | 'refills' | 'delivery' | 'results' | 'careplan' | 'forms';

export type FacilityType =
  | 'clinic'
  | 'hospital'
  | 'urgent-care'
  | 'specialist'
  | 'behavioral-health'
  | 'physical-therapy'
  | 'dental'
  | 'vision'
  | 'pharmacy'
  | 'lab-imaging'
  | 'home-health';

/** Headings on the provider picker, in order. */
export const FACILITY_GROUPS = ['Medical care', 'Therapy & wellbeing', 'Dental & vision', 'Pharmacy, labs & home care'] as const;
export type FacilityGroup = (typeof FACILITY_GROUPS)[number];

export interface FacilityTypeConfig {
  type: FacilityType;
  label: string;
  group: FacilityGroup;
  /** Modules shown as tabs. Home and Account are always present; keep it to three so the tab bar fits a phone. */
  modules: ModuleId[];
  /** Tab and heading names for this type, where they differ from the default. */
  moduleLabels: Partial<Record<ModuleId, string>>;
  /** What a booking is called here ("Next session"). */
  visitNoun: 'appointment' | 'visit' | 'session' | 'follow-up';
  /** Walk-in care: "save my spot" for today instead of requesting a day. */
  walkIn: boolean;
  /** Reasons offered when a patient asks for an appointment or visit. */
  visitReasons: string[];
  /** One line under the greeting on Home. */
  blurb: string;
}

export const MODULE_LABELS: Record<ModuleId, string> = {
  appointments: 'Appointments',
  medications: 'Medications',
  refills: 'Refills',
  delivery: 'Delivery',
  results: 'Results',
  careplan: 'Care plan',
  forms: 'Forms',
};

export const FACILITY_TYPES: Record<FacilityType, FacilityTypeConfig> = {
  clinic: {
    type: 'clinic',
    label: 'Clinic',
    group: 'Medical care',
    modules: ['appointments', 'medications', 'refills'],
    moduleLabels: {},
    visitNoun: 'appointment',
    walkIn: false,
    visitReasons: ['Annual physical', 'Follow-up', 'New concern', 'Lab results', 'Vaccination'],
    blurb: 'Appointments, medications and refills from your clinic.',
  },
  hospital: {
    type: 'hospital',
    label: 'Hospital',
    group: 'Medical care',
    modules: ['appointments', 'results', 'careplan'],
    moduleLabels: { appointments: 'Follow-ups', careplan: 'Discharge plan' },
    visitNoun: 'follow-up',
    walkIn: false,
    visitReasons: ['Follow-up after discharge', 'Specialist referral', 'Imaging', 'Pre-op visit', 'Something else'],
    blurb: 'Your discharge plan, results and follow-ups after a hospital stay.',
  },
  'urgent-care': {
    type: 'urgent-care',
    label: 'Urgent care',
    group: 'Medical care',
    modules: ['appointments', 'medications'],
    moduleLabels: { appointments: 'Visits', medications: 'After your visit' },
    visitNoun: 'visit',
    walkIn: true,
    visitReasons: ['Cough, cold or flu', 'Sprain or minor injury', 'Cut or burn', 'Infection', 'Something else'],
    blurb: 'Save your spot and keep up with care after your visit.',
  },
  specialist: {
    type: 'specialist',
    label: 'Specialty clinic',
    group: 'Medical care',
    modules: ['appointments', 'results', 'forms'],
    moduleLabels: {},
    visitNoun: 'appointment',
    walkIn: false,
    visitReasons: ['New patient consult', 'Follow-up', 'Test review', 'Procedure planning'],
    blurb: 'Appointments, test results and pre-visit forms from your specialist.',
  },
  'behavioral-health': {
    type: 'behavioral-health',
    label: 'Behavioral health',
    group: 'Therapy & wellbeing',
    modules: ['appointments', 'careplan', 'forms'],
    moduleLabels: { appointments: 'Sessions', careplan: 'Between sessions' },
    visitNoun: 'session',
    walkIn: false,
    visitReasons: ['Individual therapy', 'Couples or family', 'Medication management', 'First visit'],
    blurb: 'Sessions, practice between sessions and check-in forms with your therapist.',
  },
  'physical-therapy': {
    type: 'physical-therapy',
    label: 'Physical therapy',
    group: 'Therapy & wellbeing',
    modules: ['appointments', 'careplan', 'forms'],
    moduleLabels: { appointments: 'Sessions', careplan: 'Exercises' },
    visitNoun: 'session',
    walkIn: false,
    visitReasons: ['Knee or hip', 'Back or neck', 'Shoulder', 'After surgery', 'Sports injury'],
    blurb: 'Your sessions and home exercise program from your physical therapist.',
  },
  dental: {
    type: 'dental',
    label: 'Dental practice',
    group: 'Dental & vision',
    modules: ['appointments', 'medications'],
    moduleLabels: { medications: 'Aftercare' },
    visitNoun: 'appointment',
    walkIn: false,
    visitReasons: ['Check-up and cleaning', 'Tooth pain', 'Whitening', 'Implant consultation', 'Orthodontics'],
    blurb: 'Appointments and aftercare from your dental office.',
  },
  vision: {
    type: 'vision',
    label: 'Eye care',
    group: 'Dental & vision',
    modules: ['appointments', 'results', 'forms'],
    moduleLabels: { results: 'Exam results' },
    visitNoun: 'appointment',
    walkIn: false,
    visitReasons: ['Annual eye exam', 'Contact lens fitting', 'Eye irritation', 'Glasses pickup'],
    blurb: 'Eye exams, your latest prescription and forms before your visit.',
  },
  pharmacy: {
    type: 'pharmacy',
    label: 'Pharmacy',
    group: 'Pharmacy, labs & home care',
    modules: ['medications', 'refills', 'delivery'],
    moduleLabels: {},
    visitNoun: 'appointment',
    walkIn: false,
    visitReasons: ['Vaccination', 'Medication review', 'Talk to a pharmacist'],
    blurb: 'Doses, refills and deliveries from your pharmacy.',
  },
  'lab-imaging': {
    type: 'lab-imaging',
    label: 'Lab & imaging',
    group: 'Pharmacy, labs & home care',
    modules: ['appointments', 'results', 'forms'],
    moduleLabels: { forms: 'Prep & forms' },
    visitNoun: 'appointment',
    walkIn: false,
    visitReasons: ['Blood draw', 'X-ray', 'Ultrasound', 'MRI or CT'],
    blurb: 'Book a draw or a scan, follow the prep, and get your results.',
  },
  'home-health': {
    type: 'home-health',
    label: 'Home health',
    group: 'Pharmacy, labs & home care',
    modules: ['appointments', 'medications', 'careplan'],
    moduleLabels: { appointments: 'Visits', careplan: 'Care plan' },
    visitNoun: 'visit',
    walkIn: false,
    visitReasons: ['Nurse visit', 'Physical therapy at home', 'Wound care', 'Medication check'],
    blurb: 'Nurse and therapist visits at home, your medications and your care plan.',
  },
};

export interface Facility {
  id: string;
  name: string;
  type: FacilityType;
  city: string;
  hours: string;
  /** Brand color for this storefront, and a soft tint of it for backgrounds. */
  accent: string;
  accentSoft: string;
}

/** Demo storefronts, one per facility type. Fictional. */
export const FACILITIES: Facility[] = [
  { id: 'demo-clinic', name: 'Demo Family Clinic', type: 'clinic', city: 'Sample City, CA', hours: 'Mon to Fri 8 am to 5 pm', accent: '#5B4B8A', accentSoft: '#ECE9F4' },
  { id: 'demo-hospital', name: 'Demo General Hospital', type: 'hospital', city: 'Sample City, CA', hours: 'Follow-up clinic Mon to Fri 8 am to 6 pm', accent: '#2B5C8A', accentSoft: '#E5EDF5' },
  { id: 'demo-urgent', name: 'Demo Urgent Care', type: 'urgent-care', city: 'Sample City, CA', hours: 'Every day 8 am to 8 pm', accent: '#A5502A', accentSoft: '#F7EAE3' },
  { id: 'demo-specialist', name: 'Demo Heart & Vascular', type: 'specialist', city: 'Sample City, CA', hours: 'Mon to Fri 8 am to 4:30 pm', accent: '#8E3A4E', accentSoft: '#F6E8EC' },
  { id: 'demo-behavioral', name: 'Demo Behavioral Health', type: 'behavioral-health', city: 'Sample City, CA', hours: 'Mon to Thu 9 am to 8 pm · Fri 9 am to 5 pm', accent: '#6E4A7E', accentSoft: '#F1EAF4' },
  { id: 'demo-pt', name: 'Demo Physical Therapy', type: 'physical-therapy', city: 'Sample City, CA', hours: 'Mon to Fri 7 am to 7 pm', accent: '#4F7A33', accentSoft: '#EDF3E6' },
  { id: 'demo-dental', name: 'Demo Dental', type: 'dental', city: 'Sample City, CA', hours: 'Mon to Fri 9 am to 5 pm · Sat 9 am to noon', accent: '#1F6F8B', accentSoft: '#E3F0F4' },
  { id: 'demo-vision', name: 'Demo Eye Care', type: 'vision', city: 'Sample City, CA', hours: 'Tue to Sat 9 am to 5 pm', accent: '#3C4E9A', accentSoft: '#E8EBF6' },
  { id: 'demo-pharmacy', name: 'Demo Pharmacy', type: 'pharmacy', city: 'Sample City, CA', hours: 'Mon to Fri 9 am to 6 pm', accent: '#2D5D55', accentSoft: '#E7F0ED' },
  { id: 'demo-lab', name: 'Demo Lab & Imaging', type: 'lab-imaging', city: 'Sample City, CA', hours: 'Mon to Fri 6:30 am to 5 pm · Sat 7 am to noon', accent: '#8A6A1F', accentSoft: '#F5EFDF' },
  { id: 'demo-home', name: 'Demo Home Health', type: 'home-health', city: 'Sample City, CA', hours: 'Visits every day 8 am to 6 pm', accent: '#2F7D5B', accentSoft: '#E4F2EB' },
];

export function getFacility(id: string | null): Facility | null {
  return FACILITIES.find((f) => f.id === id) ?? null;
}

export function typeConfig(facility: Facility): FacilityTypeConfig {
  return FACILITY_TYPES[facility.type];
}

export function hasModule(facility: Facility | null, module: ModuleId): boolean {
  return !!facility && FACILITY_TYPES[facility.type].modules.includes(module);
}

export function moduleLabel(facility: Facility, module: ModuleId): string {
  return FACILITY_TYPES[facility.type].moduleLabels[module] ?? MODULE_LABELS[module];
}
