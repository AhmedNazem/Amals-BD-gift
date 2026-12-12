import {revealPicker} from './verification/reveal-picker.mjs';
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { signInWithEmailCode } from './verification/email-code.mjs';
import { returningArtist } from './verification/returning-artist.mjs';

const base = process.env.GALLERY_VERIFY_URL || 'http://127.0.0.1:3000';
if (!['127.0.0.1', 'localhost'].includes(new URL(base).hostname)) throw new Error('Use a local CMS instance.');
const credentials = await readFile(process.env.GALLERY_VERIFY_OWNER_FILE || '.data/owner-access.txt', 'utf8');
const email = credentials.match(/^Email: (.+)$/m)[1];
const browser = await chromium.launch({ channel: 'chrome' });
const context = await browser.newContext({ viewport: { width: 1366, height: 900 }, reducedMotion: 'reduce' });
// The studio's first-visit welcome is checked on its own (verify:studio-welcome).
await returningArtist(context);
const page = await context.newPage();
await page.addLocatorHandler(page.locator('.note-later'), button => button.click());
const endpoint = '/api/v1/admin/artworks';
let work;
const mutation = async (path, method, data) => {
  const response = await page.request.fetch(base + path, { method, data, headers: { Origin: base } });
  assert(response.ok(), `${method} ${path} failed with ${response.status()}`);
  return response.json();
};
const current = async () => {
  const list = await page.request.get(base + endpoint).then(response => response.json());
  return list.items.find(item => item.id === work.id);
};
try {
  await signInWithEmailCode(page, base, email);
  const gallery = await page.request.get(base + '/api/v1/gallery').then(response => response.json());
  const sample = gallery.artworks[0];
  work = await mutation(endpoint, 'POST', {
    title: 'Reveal timing verification ' + Date.now(), alt: 'Temporary local reveal test', price: '125', currency: 'USD',
    imageId: sample.image.id, motif: 'leaf', revealDuration: 6.4, revealPreset: 'ink-drop', revealVersion: 1,
  });
  assert.equal((await page.request.get(base + '/api/v1/artworks/' + work.slug)).status(), 404);
  for (const revealDuration of [1, 9, '6']) {
    const response = await page.request.patch(base + endpoint + '/' + work.id, {
      headers: { Origin: base }, data: { ...work, price: '125', revealDuration },
    });
    assert.equal(response.status(), 400);
  }
  for (const values of [{revealPreset:'unknown'}, {revealVersion:99}, {revealFocus:{x:0,y:.5}}, {revealFocus:{x:.5,y:1}}, {revealFocus:{x:'0.5',y:.4}}]) {
    const invalid = await page.request.patch(base + endpoint + '/' + work.id, {
      headers:{Origin:base}, data:{...work,price:'125',...values},
    });
    assert.equal(invalid.status(),400);
  }
  await mutation(endpoint + '/' + work.id + '/publication', 'POST', { revision: work.revision, publish: true });
  await page.reload();
  const row = () => page.locator('.admin-artwork-row').filter({ hasText: work.title });
  await row().getByRole('button', { name: 'Edit work', exact: true }).click();
  const panel = page.locator('.artwork-reveal');
  assert.equal(await panel.locator('.reveal-duration input[type=range]').inputValue(), '6.4');
  await revealPicker(panel).selectOption('rose-unfurl');
  await page.getByLabel('From left (%)',{exact:true}).fill('20');await page.getByLabel('From left (%)',{exact:true}).press('Enter');
  await panel.locator('.reveal-duration input[type=range]').focus(); await page.keyboard.press('End');
  await page.getByLabel('From top (%)',{exact:true}).fill('70');
  await page.getByRole('button', { name: 'Save draft', exact: true }).click();
  await row().waitFor();
  await page.reload();
  await row().getByRole('button', { name: 'Edit work', exact: true }).click();
  assert.equal(await panel.locator('.reveal-duration input[type=range]').inputValue(), '8');
  assert.equal(await revealPicker(panel).inputValue(), 'rose-unfurl');
  assert.equal(await page.getByLabel('From left (%)',{exact:true}).inputValue(),'20');
  assert.equal(await page.getByLabel('From top (%)',{exact:true}).inputValue(),'70');
  const old = await page.request.get(base + '/api/v1/artworks/' + work.slug).then(response => response.json());
  assert.equal(old.revealDuration, 6.4); assert.equal(old.motif, 'leaf');
  assert.equal(old.revealPreset,'ink-drop'); assert.equal(old.revealVersion,1);
  assert.equal(old.revealFocus,null);
  await page.getByRole('button', { name: 'Close editor', exact: true }).click();
  await Promise.all([
    page.waitForResponse(response => response.url().endsWith('/' + work.id + '/publication') && response.request().method() === 'POST'),
    row().getByRole('button', { name: 'Publish edits', exact: true }).click(),
  ]);
  const visitor = await browser.newContext();
  const publicPage = await visitor.newPage();
  const published = await publicPage.request.get(base + '/api/v1/artworks/' + work.slug).then(response => response.json());
  assert.equal(published.revealDuration, 8); assert.equal(published.revealPreset, 'rose-unfurl'); assert.equal(published.revealVersion,1);
  assert.deepEqual(published.revealFocus,{x:.2,y:.7});
  assert.equal((await publicPage.request.get(base + endpoint)).status(), 401);
  await publicPage.goto(base + '/en?room=gallery&view=menu');
  await publicPage.locator('.menu-works').getByRole('button', { name: new RegExp(work.title) }).hover();
  await publicPage.waitForFunction(() => document.querySelector('.ink-preview .paper-preview')?.getAttribute('data-reveal-preset') === 'rose-unfurl');
  assert.equal(await publicPage.locator('.ink-preview animate').getAttribute('dur'), '8s');
  assert.equal(await publicPage.locator('.ink-preview [data-focus-map] > svg').count(),4);
  const {revealFocus:previousFocus,...legacyInput}=await current();assert.deepEqual(previousFocus,{x:.2,y:.7});
  const preserved=await mutation(endpoint+'/'+work.id,'PATCH',{...legacyInput,price:'125'});
  assert.deepEqual(preserved.revealFocus,{x:.2,y:.7});
  const cleared=await mutation(endpoint+'/'+work.id,'PATCH',{...preserved,price:'125',revealFocus:null});
  assert.equal(cleared.revealFocus,null);
  const stillPublished=await publicPage.request.get(base+'/api/v1/artworks/'+work.slug).then(response=>response.json());
  assert.deepEqual(stillPublished.revealFocus,{x:.2,y:.7});
  await mutation(endpoint+'/'+work.id+'/publication','POST',{revision:cleared.revision,publish:true});
  assert.equal((await publicPage.request.get(base+'/api/v1/artworks/'+work.slug).then(response=>response.json())).revealFocus,null);
  await visitor.close();
  console.log('PASS real focus reload, last numeric edit, publication isolation, anonymous remapping, legacy omission and default reset');
} finally {
  if (work) {
    const latest = await current();
    if (latest) await mutation(endpoint + '/' + work.id, 'DELETE', { revision: latest.revision });
  }
  await page.request.post(base + '/api/auth/sign-out', { data: {}, headers: { Origin: base } });
  await browser.close();
}
