import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { app } from '../src/app.js';
import Application from '../src/models/Application.js';

let mongo;
const sample = { company: 'Test Company', role: 'Developer Intern', status: 'Assessment', appliedDate: '2026-12-20', deadline: '2026-12-24', notes: 'Test notes', link: 'https://example.com/job' };
before(async () => {
  // Start an isolated real MongoDB process; no production database is touched.
  mongo = await MongoMemoryServer.create({ instance: { args: ['--nounixsocket', '--setParameter', 'diagnosticDataCollectionEnabled=false'] } });
  await mongoose.connect(mongo.getUri('applyflow_test'));
});
after(async () => { await mongoose.disconnect(); if (mongo) await mongo.stop(); });
beforeEach(async () => { await Application.deleteMany({}); });

test('health endpoint confirms an actual MongoDB connection', async () => {
  const res = await request(app).get('/api/health').expect(200);
  assert.equal(res.body.database, 'connected');
});
test('POST creates a record in MongoDB, GET lists and retrieves it', async () => {
  const created = await request(app).post('/api/applications').send(sample).expect(201);
  const id = created.body.application._id;
  assert.equal((await Application.findById(id)).company, sample.company);
  const list = await request(app).get('/api/applications').expect(200);
  assert.equal(list.body.applications.length, 1);
  const detail = await request(app).get('/api/applications/' + id).expect(200);
  assert.equal(detail.body.application.role, sample.role);
});
test('PATCH persists status, notes and a cleared deadline', async () => {
  const created = await Application.create(sample);
  const res = await request(app).patch('/api/applications/' + created.id).send({status:'Interview',notes:'Prepare',deadline:null}).expect(200);
  assert.equal(res.body.application.status,'Interview');
  const stored=await Application.findById(created.id);
  assert.equal(stored.notes,'Prepare');
  assert.equal(stored.deadline,null);
});
test('DELETE removes record from database and second delete returns 404', async () => {
  const created = await Application.create(sample);
  await request(app).delete('/api/applications/' + created.id).expect(204);
  assert.equal(await Application.findById(created.id),null);
  await request(app).delete('/api/applications/' + created.id).expect(404);
});
test('reject blank required fields and invalid calendar dates; no insert',async()=>{
  const r=await request(app).post('/api/applications').send({...sample,company:' ',appliedDate:'2026-02-30'}).expect(400);
  assert.ok(r.body.errors.company);
  assert.ok(r.body.errors.appliedDate);
  assert.equal(await Application.countDocuments(),0);
});
test('reject a deadline before application date',async()=>{
  const r=await request(app).post('/api/applications').send({...sample,deadline:'2026-12-19'}).expect(400);
  assert.ok(r.body.errors.deadline);
});
test('reject invalid status, non-http URL and unexpected fields',async()=>{
  const r=await request(app).post('/api/applications').send({...sample,status:'Hired',link:'javascript:alert(1)',owner:'unexpected'}).expect(400);
  assert.ok(r.body.errors.status);
  assert.ok(r.body.errors.link);
  assert.ok(r.body.errors.owner);
});
test('reject malformed IDs and return 404 for missing valid IDs',async()=>{
  await request(app).get('/api/applications/bad-id').expect(400);
  await request(app).get('/api/applications/'+new mongoose.Types.ObjectId()).expect(404);
});
test('reject invalid partial update and preserve original data',async()=>{
  const record=await Application.create(sample);
  await request(app).patch('/api/applications/'+record.id).send({appliedDate:'2026-12-25'}).expect(400);
  await request(app).patch('/api/applications/'+record.id).send({}).expect(400);
  assert.equal((await Application.findById(record.id)).appliedDate,sample.appliedDate);
});
test('invalid JSON and unknown API routes receive structured errors',async()=>{
  await request(app).post('/api/applications').set('Content-Type','application/json').send('{broken').expect(400);
  await request(app).get('/api/unknown').expect(404);
});
