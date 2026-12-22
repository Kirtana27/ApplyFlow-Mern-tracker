import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { app } from '../server/src/app.js';
import { localDate } from '../client/src/dates.js';

const date = (offset) => { const d = new Date(); d.setDate(d.getDate()+offset); return localDate(d); };
const mongo = await MongoMemoryServer.create({ instance: { args: ['--nounixsocket','--setParameter','diagnosticDataCollectionEnabled=false'] } });
let browser, server;
try {
  await mongoose.connect(mongo.getUri('applyflow_browser_test'));
  server=app.listen(0,'127.0.0.1');
  await new Promise(resolve=>server.once('listening',resolve));
  const url='http://127.0.0.1:'+server.address().port;
  const examples=[
    ['Northstar Labs','Software Developer Intern','Assessment',-5,2],
    ['Bloom Analytics','Data Analyst Intern','Interview',-8,5],
    ['Pixel Harbor','Frontend Developer Intern','Applied',-3,null],
    ['Orbit Systems','QA Intern','Assessment',-12,-1],
    ['Willow Research','AI Intern','Offer',-19,null],
    ['Cascade Digital','Backend Intern','Rejected',-18,null]
  ];
  for(const [company,role,status,applied,deadline] of examples){
    const res=await fetch(url+'/api/applications',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({company,role,status,appliedDate:date(applied),deadline:deadline===null?null:date(deadline),notes:'Fictional demonstration record'})});
    assert.equal(res.status,201);
  }
  browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
  const page=await browser.newPage({viewport:{width:1440,height:1040}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);
  await page.getByText('Database connected').waitFor();
  assert.equal(await page.locator('tbody tr').count(),6);
  if(process.env.SCREENSHOTS==='1')await page.screenshot({path:'docs/screenshots/dashboard.png',fullPage:true});
  console.log('PASS: load dashboard and six real database records');

  await page.getByRole('textbox',{name:'Search applications'}).fill('Bloom');
  assert.equal(await page.locator('tbody tr').count(),1);
  await page.getByRole('button',{name:'Clear search'}).click();
  await page.getByLabel('Filter status').selectOption('Assessment');
  assert.equal(await page.locator('tbody tr').count(),2);
  await page.getByRole('button',{name:'Clear filters'}).click();
  await page.getByRole('button',{name:'Due soon',exact:true}).click();
  assert.equal(await page.locator('tbody tr').count(),3);
  await page.getByRole('button',{name:'Clear filters'}).click();
  await page.getByLabel('Sort applications').selectOption('Company');
  assert.ok((await page.locator('tbody tr').first().innerText()).includes('Bloom Analytics'));
  await page.getByLabel('Sort applications').selectOption('Newest');
  console.log('PASS: search, status filter, due-soon filter, sorting and clear');

  await page.getByRole('button',{name:'New application'}).click();
  await page.getByLabel('Company *').fill('Demo Works');
  await page.getByLabel('Role *').fill('Developer Intern');
  await page.getByLabel('Status *').selectOption('Assessment');
  await page.getByLabel('Next deadline').fill(date(3));
  await page.getByLabel('Notes').fill('Browser automation demonstration.');
  if(process.env.SCREENSHOTS==='1')await page.screenshot({path:'docs/screenshots/new-application.png'});
  await page.getByRole('button',{name:'Add application',exact:true}).click();
  await page.getByRole('status').getByText('Application added.').waitFor();
  await page.getByText('Demo Works',{exact:true}).last().waitFor();
  assert.equal(await page.locator('tbody tr').count(),7);
  console.log('PASS: create record via form and verify list');

  await page.getByRole('button',{name:'Edit Demo Works'}).click();
  await page.getByLabel('Status *').selectOption('Interview');
  await page.getByRole('button',{name:'Save changes'}).click();
  await page.getByText('Application updated.').waitFor();
  await page.reload();
  await page.getByText('Database connected').waitFor();
  assert.ok((await page.locator('tbody tr').filter({hasText:'Demo Works'}).innerText()).includes('Interview'));
  console.log('PASS: edit record and verify persisted status after reload');

  await page.getByRole('button',{name:'Edit Demo Works'}).click();
  await page.getByLabel('Next deadline').fill(date(-1));
  await page.getByRole('button',{name:'Save changes'}).click();
  await page.getByText('Deadline must be on or after the application date.').waitFor();
  await page.getByRole('button',{name:'Cancel',exact:true}).click();
  console.log('PASS: invalid date validation');

  await page.getByRole('button',{name:'Delete Demo Works'}).click();
  await page.getByRole('button',{name:'Cancel',exact:true}).click();
  assert.equal(await page.locator('tbody tr').count(),7);
  await page.getByRole('button',{name:'Delete Demo Works'}).click();
  await page.getByRole('button',{name:'Delete application',exact:true}).click();
  await page.getByText('Application deleted.').waitFor();
  assert.equal(await page.locator('tbody tr').count(),6);
  console.log('PASS: cancel and confirm deletion');

  const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  await mobile.goto(url);
  await mobile.getByText('Database connected').waitFor();
  assert.equal(await mobile.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
  if(process.env.SCREENSHOTS==='1')await mobile.screenshot({path:'docs/screenshots/mobile.png',fullPage:true});
  await mobile.getByRole('button',{name:'Edit Bloom Analytics'}).click();
  await mobile.getByLabel('Company *').waitFor();
  await mobile.getByRole('button',{name:'Cancel',exact:true}).click();
  await mobile.getByRole('button',{name:'New application'}).click();
  await mobile.getByLabel('Company *').waitFor();
  await mobile.getByRole('button',{name:'Cancel',exact:true}).click();
  assert.deepEqual(errors,[]);
  console.log('PASS: mobile layout and modal; no uncaught desktop frontend errors');
} finally {
  if(browser)await browser.close();
  if(server)await new Promise(resolve=>server.close(resolve));
  await mongoose.disconnect();
  await mongo.stop();
}
