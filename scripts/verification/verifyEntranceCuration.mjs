import assert from 'node:assert/strict';

export async function checkEntranceDraft({ page, base, work }) {
  const button = name => page.getByRole('button', {name, exact:true});
  const slot = number => page.getByLabel('Wall position '+number, {exact:true});
  const live = () => page.request.get(base+'/api/v1/gallery').then(r=>r.json());
  const before = await live();
  await button('Room Studio').click();
  await slot(1).selectOption(work.id);
  await slot(2).selectOption('');
  await button('Save draft').click();
  await page.getByText('Private draft saved.',{exact:true}).waitFor();
  await page.reload({ waitUntil: 'domcontentloaded' });
  await button('Room Studio').click();
  await page.waitForFunction(id=>document.querySelectorAll('.studio-fields select')[1]?.value===id,work.id);
  assert.equal(await slot(2).inputValue(),'');
  assert.deepEqual((await live()).settings.roomLayout,before.settings.roomLayout);
  await button('Publish room').click();
  await page.getByText('Publish every assigned painting or clear its wall position.').waitFor();
  await button('Walk through draft').click();
  const preview = page.frameLocator('iframe[title="Private room walkthrough"]');
  await preview.locator('.scene-surface canvas').waitFor();
  await preview.locator('.entrance-cover').waitFor({state:'detached',timeout:45000});
  await button('Back to editing').click();
  await button('Your collection').click();
}

export async function publishEntrance({page, base, work}) {
  const button = name => page.getByRole('button',{name,exact:true});
  const live = () => page.request.get(base+'/api/v1/gallery').then(r=>r.json());
  const before = await live();
  await button('Room Studio').click();
  const publish=button('Publish room');
  await publish.click();
  await page.getByText('Room published.',{exact:true}).waitFor();
  const gallery=await live();
  assert.equal(gallery.settings.roomLayout.entranceSlots[0],work.id);
  assert.equal(gallery.settings.roomLayout.entranceSlots[1],null);
  assert.deepEqual(gallery.artworks.map(a=>a.id),before.artworks.map(a=>a.id));
  await button('Your collection').click();
}

export async function restoreEntrance({page, base}) {
  const live=await page.request.get(base+'/api/v1/gallery').then(r=>r.json());
  assert.equal(live.settings.roomLayout.entranceSlots[0],null);
  await page.getByRole('button',{name:'Room Studio',exact:true}).click();
  await page.getByRole('button',{name:'Restore previous room',exact:true}).click();
  await page.getByText('Previous room restored.',{exact:true}).waitFor();
  await page.getByRole('button',{name:'Your collection',exact:true}).click();
}
