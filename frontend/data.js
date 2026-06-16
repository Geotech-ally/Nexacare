/* ════════════════════════════════════════════════════
   NexaCare HMS — Mock Data & Role Configuration
════════════════════════════════════════════════════ */
'use strict';

/* ── PATIENTS ────────────────────────────────────── */
const PATS = [
  { id:'P-001', name:'Alice Wanjiku',   age:45, sex:'F', cond:'Hypertension',       visit:'Jan 30', status:'Active',   blood:'A+',  ph:'+254712345678', dob:'1980-03-14', ins:'NHIF-123456', allergy:'Penicillin'  },
  { id:'P-002', name:'Peter Otieno',    age:62, sex:'M', cond:'Type 2 Diabetes',    visit:'Jan 28', status:'Active',   blood:'O+',  ph:'+254723456789', dob:'1963-07-22', ins:'AAR-789012',  allergy:'None'        },
  { id:'P-003', name:'Mary Njeri',      age:38, sex:'F', cond:'Chest Pain',         visit:'Jan 30', status:'Critical', blood:'B+',  ph:'+254734567890', dob:'1987-11-05', ins:'Jubilee',     allergy:'Sulfa drugs' },
  { id:'P-004', name:'James Kamau',     age:55, sex:'M', cond:'Post-op Follow-up',  visit:'Jan 27', status:'Stable',   blood:'AB-', ph:'+254745678901', dob:'1970-01-30', ins:'NHIF-654321', allergy:'None'        },
  { id:'P-005', name:'Grace Achieng',   age:29, sex:'F', cond:'Pregnancy (32 wks)', visit:'Jan 29', status:'Active',   blood:'O-',  ph:'+254756789012', dob:'1996-06-18', ins:'Britam',      allergy:'Latex'       },
  { id:'P-006', name:'Samuel Kipchoge', age:48, sex:'M', cond:'Chronic Back Pain',  visit:'Jan 25', status:'Stable',   blood:'A-',  ph:'+254767890123', dob:'1977-09-03', ins:'CIC',         allergy:'NSAIDs'      },
];

/* ── APPOINTMENTS ────────────────────────────────── */
const APPTS = [
  { t:'08:30', p:'Alice Wanjiku',   d:'Dr. Kimani',  type:'Follow-up',       s:'Confirmed'   },
  { t:'09:00', p:'Peter Otieno',    d:'Dr. Otieno',  type:'Diabetic Review', s:'In Progress' },
  { t:'09:45', p:'Mary Njeri',      d:'Dr. Kimani',  type:'Emergency',       s:'Urgent'      },
  { t:'10:30', p:'James Kamau',     d:'Dr. Waweru',  type:'Post-op Review',  s:'Scheduled'   },
  { t:'11:00', p:'Grace Achieng',   d:'Dr. Waweru',  type:'Antenatal',       s:'Scheduled'   },
  { t:'14:00', p:'Samuel Kipchoge', d:'Dr. Otieno',  type:'Consultation',    s:'Scheduled'   },
];

/* ── LAB REQUESTS ────────────────────────────────── */
const LABQ = [
  { p:'Alice Wanjiku', t:'CBC, Lipid Panel', pri:'urgent',  s:'Processing' },
  { p:'Peter Otieno',  t:'HbA1c, RBS',       pri:'routine', s:'Pending'    },
  { p:'Mary Njeri',    t:'ECG, Troponin',    pri:'stat',    s:'STAT'       },
  { p:'James Kamau',   t:'WBC, CRP',         pri:'routine', s:'Pending'    },
];

/* ── LAB RESULTS ─────────────────────────────────── */
const LABR = [
  { p:'Alice Wanjiku', t:'CBC',         r:'WBC 11.2×10⁹/L', flag:'high'   },
  { p:'Peter Otieno',  t:'HbA1c',       r:'8.4%',            flag:'high'   },
  { p:'James Kamau',   t:'CRP',         r:'2.1 mg/L',        flag:'normal' },
  { p:'Grace Achieng', t:'Haemoglobin', r:'10.8 g/dL',       flag:'low'    },
];

/* ── PRESCRIPTIONS ───────────────────────────────── */
const RXS = [
  { p:'Alice Wanjiku',   d:'Amlodipine 5mg, Lisinopril 10mg', doc:'Dr. Kimani',  s:'Active'    },
  { p:'Peter Otieno',    d:'Metformin 500mg, Glibenclamide',  doc:'Dr. Otieno',  s:'Active'    },
  { p:'Mary Njeri',      d:'Aspirin 75mg, GTN Spray',         doc:'Dr. Kimani',  s:'Dispensed' },
  { p:'James Kamau',     d:'Tramadol 50mg, Diclofenac',       doc:'Dr. Waweru',  s:'Active'    },
  { p:'Grace Achieng',   d:'Folic Acid 5mg, FeSO₄',           doc:'Dr. Waweru',  s:'Active'    },
  { p:'Samuel Kipchoge', d:'Ibuprofen 400mg, Omeprazole',     doc:'Dr. Otieno',  s:'Active'    },
];

/* ── REFERRALS ───────────────────────────────────── */
const REFS = [
  { p:'Mary Njeri',    dest:'KNH Cardiology',     tier:3, urg:'stat',    s:'In Transit' },
  { p:'Peter Otieno',  dest:'MTRH Endocrinology', tier:4, urg:'urgent',  s:'Accepted'   },
  { p:'Alice Wanjiku', dest:'Nairobi Hospital',   tier:3, urg:'routine', s:'Scheduled'  },
];

/* ── DRUGS ───────────────────────────────────────── */
const DRUGS = [
  { n:'Amlodipine 5mg',    cat:'Antihypertensive', q:480,  u:'tabs',  low:false },
  { n:'Metformin 500mg',   cat:'Antidiabetic',      q:320,  u:'tabs',  low:false },
  { n:'Amoxicillin 250mg', cat:'Antibiotic',        q:60,   u:'caps',  low:true  },
  { n:'Paracetamol 1g',    cat:'Analgesic',         q:1200, u:'tabs',  low:false },
  { n:'GTN Spray',         cat:'Antianginal',       q:8,    u:'units', low:true  },
  { n:'Folic Acid 5mg',    cat:'Supplement',        q:240,  u:'tabs',  low:false },
  { n:'Omeprazole 20mg',   cat:'PPI',               q:180,  u:'caps',  low:false },
];

/* ── USERS ───────────────────────────────────────── */
const USERS = [
  { id:'U-001', name:'Sarah Kimani',      role:'Doctor',                  email:'sarah.kimani@hospital.ke',    status:'Active',   created:'2024-01-15', dept:'Cardiology'   },
  { id:'U-002', name:'Diana Mwangi',      role:'Health Records Officer',  email:'diana.mwangi@hospital.ke',    status:'Active',   created:'2024-01-20', dept:'Records'      },
  { id:'U-003', name:'Alice Wanjiku',     role:'Patient',                 email:'alice.wanjiku@email.com',     status:'Active',   created:'2024-02-01', dept:'—'            },
  { id:'U-004', name:'Brian Omondi',      role:'Lab Technician',          email:'brian.omondi@hospital.ke',    status:'Active',   created:'2024-01-25', dept:'Laboratory'   },
  { id:'U-005', name:'Carol Njeru',       role:'Pharmacist',              email:'carol.njeru@hospital.ke',     status:'Active',   created:'2024-01-30', dept:'Pharmacy'     },
  { id:'U-006', name:'Faith Muthoni',     role:'Finance Officer',         email:'faith.muthoni@hospital.ke',   status:'Active',   created:'2024-02-07', dept:'Finance'      },
  { id:'U-007', name:'Kevin Kiptoo',      role:'Cashier',                 email:'kevin.kiptoo@hospital.ke',    status:'Active',   created:'2024-02-10', dept:'Finance'      },
  { id:'U-008', name:'Moses Wekesa',      role:'Administrator',           email:'moses.wekesa@hospital.ke',    status:'Active',   created:'2024-01-10', dept:'Admin'        },
  { id:'U-009', name:'Dr. James Waweru',  role:'Doctor',                  email:'james.waweru@hospital.ke',    status:'Active',   created:'2024-02-05', dept:'Surgery'      },
  { id:'U-010', name:'Dr. Peter Otieno',  role:'Doctor',                  email:'peter.otieno@hospital.ke',    status:'Inactive', created:'2024-01-12', dept:'Endocrinology'},
];

/* ── FINANCE ─────────────────────────────────────── */
const FIN_INVOICES = [
  { id:'INV-77F3A110', patient:'Daniel Kimani', service:'Cardiology Review', total:12500, balance:0,    status:'Paid',           due:'2026-03-15' },
  { id:'INV-19C03EAB', patient:'Grace Mutua',   service:'Lab Panel',         total:6500,  balance:3500, status:'Partially Paid', due:'2026-03-28' },
  { id:'INV-44AC9812', patient:'Naomi Achieng', service:'Maternity Review',  total:8500,  balance:8500, status:'Issued',         due:'2026-03-27' },
  { id:'INV-5BD821AF', patient:'Peter Otieno',  service:'Diabetes Clinic',   total:9500,  balance:9500, status:'Overdue',        due:'2026-03-20' },
];

const FIN_PAYMENTS = [
  { id:'PAY-3001C8AD', patient:'Daniel Kimani', invoice:'INV-77F3A110', amount:12500, method:'Insurance',    status:'Completed', date:'2026-03-15 09:10' },
  { id:'PAY-117FA441', patient:'Grace Mutua',   invoice:'INV-19C03EAB', amount:3000,  method:'Mobile Money', status:'Completed', date:'2026-03-26 13:42' },
  { id:'PAY-8210AB22', patient:'Naomi Achieng', invoice:'INV-44AC9812', amount:8500,  method:'Cash',         status:'Pending',   date:'2026-03-27 08:21' },
];

/* ── NOTIFICATIONS ───────────────────────────────── */
const NOTIFS_BASE = [
  { ico:'→',  bg:'var(--sky-dim)',    title:'New Referral Received',  body:'Mary Njeri referred to Cardiology by Dr. Kimani',        t:'5 min ago',  read:false },
  { ico:'🧪', bg:'var(--amber-dim)', title:'Lab Results Ready',       body:'Peter Otieno — HbA1c results uploaded by lab',           t:'18 min ago', read:false },
  { ico:'⚠',  bg:'var(--red-dim)',   title:'Critical Alert',          body:'Patient Mary Njeri — Troponin elevated, STAT requested',  t:'32 min ago', read:false },
  { ico:'📅', bg:'var(--cyan-dim)',  title:'Appointment Confirmed',   body:'Alice Wanjiku — 08:30 follow-up confirmed',               t:'1 hr ago',   read:true  },
  { ico:'💊', bg:'var(--violet-dim)',title:'Prescription Dispensed',  body:'James Kamau prescription collected from pharmacy',        t:'2 hr ago',   read:true  },
];

/* ── SYSTEM LOGS ─────────────────────────────────── */
const SYS_LOGS = [
  { ico:'🔑', bg:'var(--cyan-dim)',    user:'Moses Wekesa',    action:'User login — Administrator session started',          t:'Today 08:02', cat:'Auth'   },
  { ico:'＋', bg:'var(--green-dim)',   user:'Diana Mwangi',    action:'Patient registered — P-007 Grace Mutua enrolled',     t:'Today 08:45', cat:'Record' },
  { ico:'🧪', bg:'var(--amber-dim)',  user:'Brian Omondi',    action:'Lab result uploaded — Peter Otieno HbA1c 8.4%',       t:'Today 09:12', cat:'Lab'    },
  { ico:'💊', bg:'var(--violet-dim)', user:'Carol Njeru',     action:'Prescription dispensed — James Kamau Tramadol 50mg',  t:'Today 09:55', cat:'Pharm'  },
  { ico:'→',  bg:'var(--sky-dim)',    user:'Dr. Kimani',      action:'Referral created — Mary Njeri → KNH Cardiology STAT', t:'Today 10:42', cat:'Ref'    },
  { ico:'✏',  bg:'var(--bg-4)',       user:'Moses Wekesa',    action:'User U-008 set to Inactive status',                   t:'Today 11:00', cat:'Admin'  },
  { ico:'⚠',  bg:'var(--red-dim)',    user:'System',          action:'Low stock alert — GTN Spray (8 units remaining)',     t:'Today 11:30', cat:'Alert'  },
];

/* ── DEPARTMENTS ─────────────────────────────────── */
const DEPTS = [
  { name:'General Practice', head:'Dr. Sarah Kimani',  beds:40, occ:72, staff:12, status:'Operational' },
  { name:'Cardiology',       head:'Dr. James Waweru',  beds:20, occ:85, staff:8,  status:'Operational' },
  { name:'Paediatrics',      head:'Dr. Ann Muthoni',   beds:30, occ:60, staff:10, status:'Operational' },
  { name:'Obs & Gynaecology',head:'Dr. Grace Waweru',  beds:25, occ:68, staff:9,  status:'Operational' },
  { name:'Laboratory',       head:'Brian Omondi',       beds:0,  occ:0,  staff:6,  status:'Operational' },
  { name:'Pharmacy',         head:'Carol Njeru',        beds:0,  occ:0,  staff:4,  status:'Operational' },
  { name:'Finance',          head:'Faith Muthoni',      beds:0,  occ:0,  staff:5,  status:'Operational' },
];

/* ── LAB TEST GROUPS ─────────────────────────────── */
const LAB_GROUPS = {
  'Haematology':     ['Full Blood Count','ESR','Haematocrit','Blood Smear'],
  'Biochemistry':    ['Renal Function Tests','Liver Function Tests','Lipid Panel','Blood Glucose (RBS)','HbA1c','Thyroid Function'],
  'Serology':        ['HIV Screen','Hepatitis B (HBsAg)','Hepatitis C','Widal Test','VDRL/RPR'],
  'Microbiology':    ['Urinalysis','Urine C&S','Blood Culture','Stool Analysis'],
  'Cardiac Markers': ['Troponin I','CK-MB','BNP','D-Dimer'],
};

/* ── HOSPITALS ───────────────────────────────────── */
const HOSPITALS = [
  { name:'Kenyatta National Hospital',  loc:'Nairobi', tier:4 },
  { name:'MTRH',                        loc:'Eldoret',  tier:4 },
  { name:'Coast General Hospital',      loc:'Mombasa',  tier:3 },
  { name:'Nairobi Hospital',            loc:'Nairobi',  tier:3 },
  { name:'Aga Khan Hospital',           loc:'Nairobi',  tier:3 },
  { name:'KU Teaching Hospital',        loc:'Nairobi',  tier:3 },
];

/* ── DEMO USER NAMES ─────────────────────────────── */
const DEMO_NAMES = {
  Doctor:                  'Sarah Kimani',
  'Health Records Officer':'Diana Mwangi',
  Patient:                 'Alice Wanjiku',
  'Lab Technician':        'Brian Omondi',
  Pharmacist:              'Carol Njeru',
  'Finance Officer':       'Faith Muthoni',
  Cashier:                 'Kevin Kiptoo',
  Administrator:           'Moses Wekesa',
};

/* ── ROLE CONFIGURATION ──────────────────────────── */
const ROLE_CFG = {
  Doctor: {
    av:'DR', col:'var(--cyan)', pfx:'Dr.',
    stats:[
      { l:'My Patients',   v:'24',  i:'👥', c:'sc-cyan',   si:'si-cyan',   ch:'↑3 this week', d:'up'  },
      { l:'Appointments',  v:'8',   i:'📅', c:'sc-sky',    si:'si-sky',    ch:'Today',         d:'neu' },
      { l:'Pending Refs',  v:'3',   i:'→',  c:'sc-amber',  si:'si-amber',  ch:'↑1 new',        d:'dn'  },
      { l:'Prescriptions', v:'12',  i:'💊', c:'sc-green',  si:'si-green',  ch:'This week',     d:'up'  },
    ],
    nav:[
      { id:'s-dashboard',   i:'⌂',  l:'Dashboard'            },
      { id:'s-patients',    i:'👥', l:'Patients'              },
      { id:'s-appts',       i:'📅', l:'Appointments'          },
      { id:'s-med-records', i:'📋', l:'Medical Records'       },
      { id:'s-lab',         i:'🧪', l:'Lab Requests'          },
      { id:'s-lab-results', i:'📊', l:'Lab Results'           },
      { id:'s-pharmacy',    i:'💊', l:'Prescriptions'         },
      { id:'s-referrals',   i:'→',  l:'Referrals', badge:3   },
      { id:'s-reports',     i:'📈', l:'Reports'               },
    ],
  },
  'Health Records Officer': {
    av:'HR', col:'var(--sky)', pfx:'',
    stats:[
      { l:'Total Patients',  v:'1,284', i:'👥', c:'sc-cyan',  si:'si-cyan',  ch:'All time',    d:'neu' },
      { l:'New This Month',  v:'47',    i:'＋', c:'sc-green', si:'si-green', ch:'↑12%',        d:'up'  },
      { l:'Pending Records', v:'8',     i:'📝', c:'sc-amber', si:'si-amber', ch:'Need update', d:'dn'  },
      { l:'Referrals Filed', v:'23',    i:'→',  c:'sc-sky',   si:'si-sky',   ch:'This month',  d:'neu' },
    ],
    nav:[
      { id:'s-dashboard',   i:'⌂',  l:'Dashboard'        },
      { id:'s-pat-reg',     i:'＋', l:'Register Patient' },
      { id:'s-patients',    i:'👥', l:'All Patients'     },
      { id:'s-book-appt',   i:'📅', l:'Book Appointment' },
      { id:'s-appts',       i:'🗓', l:'My Appointments'  },
      { id:'s-referrals',   i:'→',  l:'Referrals'        },
      { id:'s-reports',     i:'📈', l:'Reports'           },
    ],
  },
  Patient: {
    av:'PT', col:'var(--sky)', pfx:'',
    stats:[
      { l:'Appointments', v:'2', i:'📅', c:'sc-sky',    si:'si-sky',    ch:'Next: Feb 1',  d:'neu' },
      { l:'Active Meds',  v:'3', i:'💊', c:'sc-green',  si:'si-green',  ch:'All taken',    d:'up'  },
      { l:'Lab Results',  v:'1', i:'🧪', c:'sc-amber',  si:'si-amber',  ch:'New result',   d:'neu' },
      { l:'Referrals',    v:'1', i:'→',  c:'sc-violet', si:'si-violet', ch:'In progress',  d:'neu' },
    ],
    nav:[
      { id:'s-dashboard',   i:'⌂',  l:'My Dashboard'  },
      { id:'s-my-profile',  i:'👤', l:'My Profile'     },
      { id:'s-book-appt',   i:'📅', l:'Book Appointment'},
      { id:'s-appts',       i:'🗓', l:'My Appointments' },
      { id:'s-patients',    i:'📋', l:'Medical Records' },
      { id:'s-lab-results', i:'🧪', l:'Lab Results'     },
      { id:'s-pharmacy',    i:'💊', l:'Prescriptions'   },
      { id:'s-referrals',   i:'→',  l:'My Referrals'   },
      { id:'s-notifs',      i:'🔔', l:'Notifications'   },
    ],
  },
  'Lab Technician': {
    av:'LB', col:'var(--amber)', pfx:'',
    stats:[
      { l:'Pending Tests',   v:'8',  i:'⏳', c:'sc-amber', si:'si-amber', ch:'3 urgent',  d:'dn'  },
      { l:'Completed Today', v:'14', i:'✓',  c:'sc-green', si:'si-green', ch:'↑ vs yest', d:'up'  },
      { l:'STAT Requests',   v:'2',  i:'⚡', c:'sc-red',   si:'si-red',   ch:'Immediate', d:'neu' },
      { l:'Await Upload',    v:'5',  i:'↑',  c:'sc-sky',   si:'si-sky',   ch:'Ready',     d:'neu' },
    ],
    nav:[
      { id:'s-dashboard',    i:'⌂',  l:'Dashboard'                },
      { id:'s-lab',          i:'🧪', l:'Lab Requests', badge:3    },
      { id:'s-record-tests', i:'✏',  l:'Record Results'           },
      { id:'s-lab-results',  i:'📊', l:'Completed Tests'          },
      { id:'s-patients',     i:'👥', l:'Patients'                  },
      { id:'s-reports',      i:'📈', l:'Reports'                   },
    ],
  },
  Pharmacist: {
    av:'PH', col:'var(--violet)', pfx:'',
    stats:[
      { l:'Pending Rx',  v:'6',   i:'📋', c:'sc-cyan',   si:'si-cyan',   ch:'To dispense', d:'neu' },
      { l:'Dispensed',   v:'9',   i:'✓',  c:'sc-green',  si:'si-green',  ch:'↑2 vs avg',   d:'up'  },
      { l:'Low Stock',   v:'2',   i:'⚠',  c:'sc-red',    si:'si-red',    ch:'Reorder now', d:'dn'  },
      { l:'Drug SKUs',   v:'145', i:'📦', c:'sc-violet', si:'si-violet', ch:'In stock',    d:'neu' },
    ],
    nav:[
      { id:'s-dashboard',    i:'⌂',  l:'Dashboard'                    },
      { id:'s-pharmacy',     i:'💊', l:'Prescriptions', badge:6       },
      { id:'s-dispense',     i:'✓',  l:'Dispense Medication'          },
      { id:'s-drug-inv',     i:'📦', l:'Drug Inventory'               },
      { id:'s-stock-mgmt',   i:'📊', l:'Stock Management'             },
      { id:'s-reports',      i:'📈', l:'Reports'                       },
    ],
  },
  'Finance Officer': {
    av:'FN', col:'var(--green)', pfx:'',
    stats:[
      { l:'Collected Today', v:'KSh 15.5K', i:'💰', c:'sc-green', si:'si-green', ch:'↑2.1K vs yesterday', d:'up'  },
      { l:'Open Invoices',   v:'3',         i:'🧾', c:'sc-amber', si:'si-amber', ch:'Needs follow-up',     d:'dn'  },
      { l:'Overdue Bills',   v:'1',         i:'⚠', c:'sc-red',   si:'si-red',   ch:'Escalate today',      d:'dn'  },
      { l:'Payment Channels',v:'3',         i:'💳', c:'sc-sky',   si:'si-sky',   ch:'Cash, MM, Insurance', d:'neu' },
    ],
    nav:[
      { id:'s-dashboard', i:'⌂',  l:'Dashboard'         },
      { id:'s-finance',   i:'🧾', l:'Invoices', badge:3 },
      { id:'s-revenue',   i:'💰', l:'Revenue Summary'   },
      { id:'s-patients',  i:'👥', l:'Patients'          },
      { id:'s-reports',   i:'📈', l:'Reports'           },
    ],
  },
  Cashier: {
    av:'CS', col:'var(--amber)', pfx:'',
    stats:[
      { l:'Payments Today',   v:'12',        i:'💳', c:'sc-sky',   si:'si-sky',   ch:'Front desk activity', d:'neu' },
      { l:'Collected Today',  v:'KSh 15.5K', i:'💰', c:'sc-green', si:'si-green', ch:'↑ Morning rush',      d:'up'  },
      { l:'Pending Receipts', v:'1',         i:'🧾', c:'sc-amber', si:'si-amber', ch:'Verify mobile money', d:'dn'  },
      { l:'Open Invoices',    v:'3',         i:'📋', c:'sc-cyan',  si:'si-cyan',  ch:'Queue at billing',    d:'neu' },
    ],
    nav:[
      { id:'s-dashboard', i:'⌂',  l:'Dashboard'     },
      { id:'s-finance',   i:'🧾', l:'Invoice Queue' },
      { id:'s-revenue',   i:'💰', l:'Collections'   },
      { id:'s-patients',  i:'👥', l:'Patients'      },
    ],
  },
  Administrator: {
    av:'AD', col:'var(--red)', pfx:'',
    stats:[
      { l:'Total Patients', v:'1,284', i:'👥', c:'sc-cyan',   si:'si-cyan',   ch:'All time',    d:'neu' },
      { l:'Staff Members',  v:'248',   i:'👔', c:'sc-sky',    si:'si-sky',    ch:'Active',      d:'up'  },
      { l:'Departments',    v:'12',    i:'🏢', c:'sc-violet', si:'si-violet', ch:'Operational', d:'neu' },
      { l:'Bed Occupancy',  v:'78%',   i:'🛏', c:'sc-amber',  si:'si-amber',  ch:'↑from 71%',   d:'dn'  },
    ],
    nav:[
      { id:'s-dashboard',    i:'⌂',  l:'Dashboard'         },
      { id:'s-users',        i:'👥', l:'User Management'   },
      { id:'s-role-mgmt',    i:'🔐', l:'Role Management'   },
      { id:'s-hospital-mgmt',i:'🏥', l:'Hospital Management'},
      { id:'s-pat-reg',      i:'＋', l:'Register Patient'  },
      { id:'s-appts',        i:'📅', l:'Appointments'       },
      { id:'s-lab',          i:'🧪', l:'Laboratory'         },
      { id:'s-pharmacy',     i:'💊', l:'Pharmacy'           },
      { id:'s-referrals',    i:'→',  l:'Referrals'          },
      { id:'s-sys-logs',     i:'📋', l:'System Logs'        },
      { id:'s-reports',      i:'📈', l:'Reports'            },
      { id:'s-sys-settings', i:'⚙',  l:'System Settings'   },
    ],
  },
};
