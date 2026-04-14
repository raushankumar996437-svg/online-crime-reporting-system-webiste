// src/data/constants.js

export const CRIME_CATEGORIES = [
  { name: 'Cybercrime',          icon: '💻', count: '2,847', color: 'var(--red)' },
  { name: 'Vehicle Theft',       icon: '🚗', count: '1,203', color: '#FF9800' },
  { name: 'Financial Fraud',     icon: '💳', count: '3,541', color: '#E91E63' },
  { name: 'Burglary',            icon: '🏠', count: '892',   color: 'var(--blue)' },
  { name: 'Assault / EVE',       icon: '👊', count: '672',   color: 'var(--cyan)' },
  { name: 'Missing Person',      icon: '🔍', count: '421',   color: 'var(--green)' },
  { name: 'Drug Trafficking',    icon: '💊', count: '318',   color: '#9C27B0' },
  { name: 'Harassment/Stalking', icon: '📱', count: '584',   color: 'var(--yellow)' },
];

export const DEMO_CASE = {
  id: 'SUK-2024-384719',
  type: 'Cybercrime — Online Financial Fraud',
  date: '14 November 2024',
  status: 'INVESTIGATING',
  officer: 'Inspector Ramesh Kumar (Badge: DL-4782)',
  station: 'Cyber Crime Cell, Delhi District',
  contact: '+91-11-2345-6789',
  next: '22 November 2024',
  timeline: [
    { date: '14 Nov 2024, 10:32 AM', title: 'Complaint Registered',  desc: 'Complaint received and assigned Case ID. Acknowledgment sent.',         done: true,  active: false },
    { date: '15 Nov 2024, 09:15 AM', title: 'Case Assigned',         desc: 'Assigned to Inspector Ramesh Kumar, Cyber Crime Cell, Delhi.',           done: true,  active: false },
    { date: '16 Nov 2024, 02:45 PM', title: 'Initial Investigation', desc: 'Bank account details subpoenaed. ISP logs requested.',                   done: true,  active: false },
    { date: '18 Nov 2024, 11:00 AM', title: 'Forensic Analysis',     desc: 'Digital forensics team analyzing transaction logs and IP data.',         done: false, active: true  },
    { date: '22 Nov 2024',           title: 'Next Hearing / Review', desc: 'Scheduled case review with senior officer.',                             done: false, active: false },
    { date: 'TBD',                   title: 'Final Resolution',      desc: 'Case closure / charge sheet filing pending investigation.',              done: false, active: false },
  ],
};

export const DASHBOARD_CASES = [
  { id: 'SUK-2024-384719', category: 'Cybercrime',       date: '14 Nov 2024', status: 'INVESTIGATING', officer: 'Insp. Ramesh' },
  { id: 'SUK-2024-291043', category: 'Financial Fraud',  date: '02 Oct 2024', status: 'RESOLVED',      officer: 'SI Priya K.' },
  { id: 'SUK-2024-187234', category: 'Vehicle Theft',    date: '18 Sep 2024', status: 'INVESTIGATING', officer: 'Insp. Amit S.' },
  { id: 'SUK-2024-104892', category: 'Harassment',       date: '05 Aug 2024', status: 'OPEN',          officer: '—' },
];

export const ADMIN_CASES = [
  { id: 'SUK-2024-902847', type: 'Assault',          reporter: 'Anita Rao',   date: '2024-11-18', urgency: 'HIGH',   status: 'OPEN',          officer: 'Insp. R. Kumar' },
  { id: 'SUK-2024-891034', type: 'Kidnapping',       reporter: 'Anonymous',   date: '2024-11-17', urgency: 'HIGH',   status: 'INVESTIGATING', officer: 'Insp. P. Kaur' },
  { id: 'SUK-2024-884291', type: 'Cybercrime',       reporter: 'Raj Patel',   date: '2024-11-17', urgency: 'MEDIUM', status: 'OPEN',          officer: '—' },
  { id: 'SUK-2024-876544', type: 'Drug Trafficking', reporter: 'Anonymous',   date: '2024-11-16', urgency: 'HIGH',   status: 'INVESTIGATING', officer: 'SI A. Sharma' },
  { id: 'SUK-2024-869123', type: 'Bank Fraud',       reporter: 'Sunita Joshi',date: '2024-11-16', urgency: 'MEDIUM', status: 'OPEN',          officer: '—' },
  { id: 'SUK-2024-384719', type: 'Cybercrime',       reporter: 'Rahul Sharma',date: '2024-11-14', urgency: 'MEDIUM', status: 'INVESTIGATING', officer: 'Insp. R. Kumar' },
  { id: 'SUK-2024-291043', type: 'Financial Fraud',  reporter: 'Priya S.',    date: '2024-10-02', urgency: 'LOW',    status: 'RESOLVED',      officer: 'SI P. Kaur' },
  { id: 'SUK-2024-187234', type: 'Vehicle Theft',    reporter: 'Ramesh K.',   date: '2024-09-18', urgency: 'LOW',    status: 'INVESTIGATING', officer: 'Insp. A. Sharma' },
  { id: 'SUK-2024-104892', type: 'Harassment',       reporter: 'Meena G.',    date: '2024-08-05', urgency: 'LOW',    status: 'OPEN',          officer: '—' },
];

export const OFFICERS_DATA = [
  { name: 'Insp. Ramesh Kumar', rank: 'Inspector',      dept: 'Cyber Crime Cell',   badge: 'DL-4782', status: 'On Duty', active: 18, closed: 247, rating: 4.2, icon: '👨‍💼' },
  { name: 'Insp. Priya Kaur',   rank: 'Inspector',      dept: 'Special Branch',     badge: 'PB-2341', status: 'Field',   active: 12, closed: 284, rating: 4.9, icon: '👩‍💼' },
  { name: 'SI Amit Sharma',     rank: 'Sub-Inspector',  dept: 'Homicide Division',  badge: 'MH-6782', status: 'On Duty', active: 22, closed: 261, rating: 4.6, icon: '👨‍💼' },
  { name: 'SI Meena Patel',     rank: 'Sub-Inspector',  dept: 'Cyber Crime Cell',   badge: 'GJ-3391', status: 'On Duty', active: 15, closed: 223, rating: 4.3, icon: '👩‍💼' },
  { name: 'Const. Suresh Nair', rank: 'Constable',      dept: 'Traffic Police',     badge: 'KL-1122', status: 'Field',   active: 8,  closed: 142, rating: 3.9, icon: '👨‍💼' },
  { name: 'Insp. Deepa Singh',  rank: 'Inspector',      dept: 'Narcotics Bureau',   badge: 'UP-5511', status: 'Off Duty',active: 0,  closed: 198, rating: 4.4, icon: '👩‍💼' },
];

export const ACTIVITY_FEED = [
  { icon: '🚨', bg: 'rgba(255,23,68,0.12)',   title: 'New High-Urgency Case',   sub: 'Kidnapping reported — SUK-2024-891034',   time: '2 min ago'  },
  { icon: '✅', bg: 'rgba(0,230,118,0.10)',   title: 'Case Resolved',           sub: 'SUK-2024-291043 — Financial Fraud',       time: '18 min ago' },
  { icon: '👮', bg: 'rgba(0,229,255,0.08)',   title: 'Officer Assigned',        sub: 'Insp. Ramesh → SUK-2024-884291',          time: '34 min ago' },
  { icon: '📋', bg: 'rgba(0,102,255,0.10)',   title: 'New Complaint Filed',     sub: 'Cybercrime — Online Banking Fraud',        time: '1 hr ago'   },
  { icon: '🔍', bg: 'rgba(255,214,0,0.08)',   title: 'Investigation Update',    sub: 'SUK-2024-876544 — Drug case progress',    time: '2 hr ago'   },
  { icon: '📞', bg: 'rgba(0,229,255,0.06)',   title: 'Victim Contacted',        sub: 'SUK-2024-869123 — Follow-up completed',   time: '3 hr ago'   },
];

export const FAQ_DATA = [
  { q: 'How do I file a complaint on SURAKSHA?',       a: 'Click "File Report" in the navigation. Complete the 3-step form with incident details, personal info, and evidence upload. You\'ll receive a Case ID immediately after submission.' },
  { q: 'Can I file a complaint anonymously?',          a: 'Yes! During Step 2 of the complaint form, enable the "File Anonymously" toggle. Your identity will be hidden from public records while officers can still contact you via encrypted channel.' },
  { q: 'How long does it take for police to respond?', a: 'For high-urgency cases, initial response is within 2-4 hours. Medium urgency within 24 hours. General complaints are processed within 72 hours.' },
  { q: 'What types of evidence can I upload?',         a: 'Images (JPG, PNG), videos (MP4, AVI), and PDF documents. Maximum file size is 50 MB each. All uploads are encrypted and stored securely on government servers.' },
  { q: 'How do I track my complaint status?',          a: 'Use "Track Case" with your Case Reference ID (format: SUK-YYYY-XXXXXX). You\'ll see real-time investigation updates, assigned officer, and next steps.' },
  { q: 'Is my personal information secure?',           a: 'Yes. All data is encrypted with AES-256 and stored on secure government servers. Your Aadhaar information is separately encrypted and only accessible to authorized personnel.' },
  { q: 'Can I withdraw or modify my complaint?',       a: 'Yes. You can request modification within 48 hours of filing by contacting the assigned officer or visiting your nearest police station with your Case ID.' },
  { q: 'What if I face an emergency situation?',       a: 'For immediate emergencies, call 112 (Emergency) or 100 (Police). SURAKSHA is for non-emergency reporting.' },
  { q: 'How do I reset my forgotten password?',        a: 'Click "Forgot Password?" on the login page. Enter your registered email, verify the OTP sent, and set a new password in under 2 minutes.' },
  { q: 'In which languages is SURAKSHA available?',   a: 'Currently English and Hindi. Regional language support (Gujarati, Marathi, Tamil, Telugu, Bengali) is being rolled out in phases.' },
];
