import 'dotenv/config';
import mongoose from 'mongoose';
import Application from './models/Application.js';
const uri = process.env.MONGODB_URI;
if (!uri) throw new Error('Configure server/.env first.');
const date = (offset) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
};
const demo = [
  { company: 'Northstar Labs', role: 'Software Developer Intern', status: 'Assessment', appliedDate: date(-5), deadline: date(2), notes: 'Finish the coding challenge and review the README.' },
  { company: 'Bloom Analytics', role: 'Data Analyst Intern', status: 'Interview', appliedDate: date(-8), deadline: date(5), notes: 'Prepare SQL practice and portfolio walkthrough.' },
  { company: 'Pixel Harbor', role: 'Frontend Developer Intern', status: 'Applied', appliedDate: date(-3), deadline: null, notes: 'Waiting for a response.' },
  { company: 'Orbit Systems', role: 'QA Intern', status: 'Assessment', appliedDate: date(-12), deadline: date(-1), notes: 'Follow up on assessment availability.' },
  { company: 'Willow Research', role: 'AI Intern', status: 'Offer', appliedDate: date(-19), deadline: null, notes: 'Review offer details.' },
  { company: 'Cascade Digital', role: 'Backend Intern', status: 'Rejected', appliedDate: date(-18), deadline: null, notes: 'Record feedback and continue applying.' }
];
try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
  // Only seed an empty collection; never delete or overwrite user data.
  if (await Application.countDocuments() > 0) {
    console.log('Seed skipped: existing applications were preserved.');
  } else {
    await Application.insertMany(demo);
    console.log('Six fictional applications created.');
  }
} finally { await mongoose.disconnect(); }
