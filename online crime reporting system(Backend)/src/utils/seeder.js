// src/utils/seeder.js
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
require('dotenv').config();
 
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/suraksha_db';
 
const officersData = [
  { name: 'Ramesh Kumar',  email: 'ramesh.kumar@police.gov.in',  badgeId: 'DL-4782', password: 'Admin@123',   rank: 'Inspector',    department: 'Cyber Crime Cell',  station: 'Cyber Crime HQ, Delhi',      jurisdiction: 'Delhi',       mobile: '9811223344', role: 'admin',      status: 'On Duty',  activeCases: 18, closedCases: 247, rating: 4.2 },
  { name: 'Priya Kaur',    email: 'priya.kaur@police.gov.in',    badgeId: 'PB-2341', password: 'Officer@123', rank: 'Inspector',    department: 'Special Branch',    station: 'Special Branch, Chandigarh', jurisdiction: 'Punjab',      mobile: '9823445566', role: 'supervisor', status: 'Field',    activeCases: 12, closedCases: 284, rating: 4.9 },
  { name: 'Amit Sharma',   email: 'amit.sharma@police.gov.in',   badgeId: 'MH-6782', password: 'Officer@123', rank: 'Sub-Inspector',department: 'Homicide Division', station: 'Crime Branch, Mumbai',       jurisdiction: 'Maharashtra', mobile: '9867788990', role: 'officer',    status: 'On Duty',  activeCases: 22, closedCases: 261, rating: 4.6 },
  { name: 'Meena Patel',   email: 'meena.patel@police.gov.in',   badgeId: 'GJ-3391', password: 'Officer@123', rank: 'Sub-Inspector',department: 'Cyber Crime Cell',  station: 'Cyber Cell, Ahmedabad',     jurisdiction: 'Gujarat',     mobile: '9898001122', role: 'officer',    status: 'On Duty',  activeCases: 15, closedCases: 223, rating: 4.3 },
  { name: 'Suresh Nair',   email: 'suresh.nair@police.gov.in',   badgeId: 'KL-1122', password: 'Officer@123', rank: 'Constable',    department: 'Traffic Police',    station: 'Traffic Control, Kochi',    jurisdiction: 'Kerala',      mobile: '9912233445', role: 'officer',    status: 'Field',    activeCases: 8,  closedCases: 142, rating: 3.9 },
  { name: 'Deepa Singh',   email: 'deepa.singh@police.gov.in',   badgeId: 'UP-5511', password: 'Officer@123', rank: 'Inspector',    department: 'Narcotics Bureau',  station: 'NCB Office, Lucknow',       jurisdiction: 'UP',          mobile: '9934455667', role: 'officer',    status: 'Off Duty', activeCases: 0,  closedCases: 198, rating: 4.4 },
];
 
const citizensRaw = [
  { firstName: 'Rahul',  lastName: 'Sharma',  email: 'rahul.sharma@gmail.com',  mobile: '9876543210', password: 'Citizen@123', state: 'Delhi',       isVerified: true  },
  { firstName: 'Priya',  lastName: 'Joshi',   email: 'priya.joshi@gmail.com',   mobile: '9876543211', password: 'Citizen@123', state: 'Maharashtra', isVerified: true  },
  { firstName: 'Amit',   lastName: 'Gupta',   email: 'amit.gupta@gmail.com',    mobile: '9876543212', password: 'Citizen@123', state: 'Gujarat',     isVerified: false },
  { firstName: 'Sunita', lastName: 'Verma',   email: 'sunita.verma@gmail.com',  mobile: '9876543213', password: 'Citizen@123', state: 'Rajasthan',   isVerified: true  },
  { firstName: 'Ravi',   lastName: 'Kumar',   email: 'ravi.kumar@gmail.com',    mobile: '9876543214', password: 'Citizen@123', state: 'Karnataka',   isVerified: true  },
];
 
const categories = ['Cybercrime','Vehicle Theft','Financial Fraud','Burglary','Assault / EVE Teasing','Missing Person','Drug Trafficking','Harassment / Stalking','Domestic Violence','Other'];
const urgencies  = ['low','med','high'];
const statuses   = ['OPEN','UNDER REVIEW','INVESTIGATING','RESOLVED','CLOSED'];
const states     = ['Delhi','Maharashtra','Gujarat','Karnataka','Tamil Nadu','Rajasthan','UP','West Bengal'];
const descs      = [
  'Fraudsters called pretending to be bank officials and convinced me to share my OTP. Rs. 45,000 was debited.',
  'My Honda City was stolen from outside my office premises around 11 PM. No witnesses found.',
  'Unknown persons broke into my house. TV, laptop, and cash Rs. 80,000 were stolen.',
  'Received threatening messages on WhatsApp from unknown number demanding money.',
  'My daughter has been missing since yesterday morning. She left for school but never reached.',
  'Online seller took payment of Rs. 12,000 but never delivered the product.',
  'Neighbor is regularly harassing my family using abusive language.',
  'Was physically assaulted by a group of men near the market.',
];
 
const pick   = arr => arr[Math.floor(Math.random() * arr.length)];
const daysAgo = n => new Date(Date.now() - n * 86400000);
 
async function seedDB() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');
 
    const db = mongoose.connection.db;
 
    // Drop ALL collections cleanly
    const colls = await db.listCollections().toArray();
    for (const c of colls) {
      await db.collection(c.name).drop().catch(() => {});
    }
    console.log('🗑️  Cleared existing data');
 
    // ── Officers ──
    const officerColl  = db.collection('officers');
    const hashedOfficers = await Promise.all(officersData.map(async o => {
      const salt   = await bcrypt.genSalt(12);
      const hashed = await bcrypt.hash(o.password, salt);
      return { ...o, password: hashed, isActive: true, createdAt: new Date(), updatedAt: new Date() };
    }));
    const offResult  = await officerColl.insertMany(hashedOfficers);
    const officerIds = Object.values(offResult.insertedIds);
    console.log(`👮 Created ${officerIds.length} officers`);
 
    // ── Citizens (with unique citizenId) ──
    const citizenColl = db.collection('citizens');
    const year = new Date().getFullYear();
    const hashedCitizens = await Promise.all(citizensRaw.map(async (c, i) => {
      const salt   = await bcrypt.genSalt(12);
      const hashed = await bcrypt.hash(c.password, salt);
      return {
        ...c,
        password:  hashed,
        citizenId: `CIT-${year}-${String(i + 1).padStart(6, '0')}`,
        isActive:  true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    }));
    const citResult  = await citizenColl.insertMany(hashedCitizens);
    const citizenIds = Object.values(citResult.insertedIds);
    console.log(`👤 Created ${citizenIds.length} citizens`);
 
    // ── Complaints ──
    const complaintColl = db.collection('complaints');
    const complaints    = [];
 
    for (let i = 0; i < 50; i++) {
      const cId      = citizenIds[Math.floor(Math.random() * citizenIds.length)];
      const oId      = officerIds[Math.floor(Math.random() * officerIds.length)];
      const status   = pick(statuses);
      const created  = daysAgo(Math.floor(Math.random() * 120) + 1);
      const assigned = new Date(created.getTime() + Math.floor(Math.random() * 24) * 3600000);
 
      const timeline = [{ title: 'Complaint Registered', description: 'Complaint received and Case ID assigned.', date: created }];
      if (status !== 'OPEN') timeline.push({ title: 'Case Assigned', description: 'Assigned to investigating officer.', date: assigned });
      if (['INVESTIGATING','RESOLVED','CLOSED'].includes(status)) timeline.push({ title: 'Investigation Started', description: 'Evidence collection started.', date: new Date(assigned.getTime() + 86400000) });
      if (['RESOLVED','CLOSED'].includes(status)) timeline.push({ title: 'Case Resolved', description: 'Investigation completed.', date: daysAgo(Math.floor(Math.random() * 15) + 1) });
 
      complaints.push({
        caseId:          `SUK-${year}-${String(i + 1).padStart(6, '0')}`,
        citizen:         cId,
        isAnonymous:     false,
        reporterRelation:'I am the victim',
        category:        pick(categories),
        incidentDate:    daysAgo(Math.floor(Math.random() * 150) + 1),
        location:        { address: `${Math.floor(Math.random()*200)+1}, Sector ${Math.floor(Math.random()*50)+1}`, city: pick(['Delhi','Mumbai','Ahmedabad','Bangalore']), state: pick(states), pincode: String(Math.floor(100000 + Math.random() * 900000)) },
        description:     pick(descs),
        urgency:         pick(urgencies),
        status,
        assignedOfficer: status !== 'OPEN' ? oId : null,
        assignedAt:      status !== 'OPEN' ? assigned : null,
        evidence:        [],
        timeline,
        isFlagged:       false,
        resolvedAt:      ['RESOLVED','CLOSED'].includes(status) ? daysAgo(Math.floor(Math.random()*15)+1) : null,
        resolutionNote:  ['RESOLVED','CLOSED'].includes(status) ? 'Case closed after investigation.' : '',
        createdAt:       created,
        updatedAt:       new Date()
      });
    }
 
    await complaintColl.insertMany(complaints);
    console.log(`📋 Created ${complaints.length} complaints`);
 
    console.log('\n✅ DATABASE SEEDED SUCCESSFULLY!\n');
    console.log('═══════════════════════════════════════');
    console.log('  ADMIN LOGIN:');
    console.log('  Badge ID : DL-4782');
    console.log('  Password : Admin@123');
    console.log('───────────────────────────────────────');
    console.log('  CITIZEN LOGIN:');
    console.log('  Email    : rahul.sharma@gmail.com');
    console.log('  Password : Citizen@123');
    console.log('═══════════════════════════════════════\n');
 
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeder error:', err.message);
    process.exit(1);
  }
}
 
seedDB();