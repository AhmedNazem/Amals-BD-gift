import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {signInWithEmailCode} from './verification/email-code.mjs';
import {isNoteScene,uniqueNoteScenes} from '@amal/shared/note-scenes';
const base=process.env.GALLERY_VERIFY_URL||'http://127.0.0.1:3000';
if(!['127.0.0.1','localhost'].includes(new URL(base).hostname))throw new Error('Use a local CMS.');
const anonymous=await fetch(base+'/api/v1/admin/notes/review');assert.equal(anonymous.status,401);
const credentials=await readFile('.data/owner-access.txt','utf8'),email=credentials.match(/^Email: (.+)$/m)[1];
const browser=await chromium.launch({channel:'chrome'}),page=await browser.newPage({reducedMotion:'reduce'});
await page.addLocatorHandler(page.locator('.note-later'),button=>button.click());
try{
  await signInWithEmailCode(page,base,email);
  const received=()=>page.request.get(base+'/api/v1/admin/notes').then(r=>r.json());
  const before=await received(),response=await page.request.get(base+'/api/v1/admin/notes/review');
  assert.equal(response.status(),200);assert.match(response.headers()['cache-control'],/no-store/);
  const {notes}=await response.json();assert.equal(notes.length,30);
  assert(notes.every(note=>note.text.trim()&&note.textAr.trim()&&isNoteScene(note.illustration)));
  assert.equal(new Set(notes.map(note=>note.illustration)).size,30);
  assert.deepEqual(notes.map(note=>note.illustration),[...uniqueNoteScenes]);
  assert.equal(new Set(notes.map(note=>note.text)).size,30);assert.equal(new Set(notes.map(note=>note.textAr)).size,30);
  assert(notes.every(note=>!note.signature&&!note.signatureAr));
  assert.deepEqual(await received(),before);
  console.log('PASS real artist-only 30-note bilingual study, thirty unique scenes, no-store and unchanged delivery history');
}finally{
  await page.request.post(base+'/api/auth/sign-out',{data:{},headers:{Origin:base}});await browser.close();
}
