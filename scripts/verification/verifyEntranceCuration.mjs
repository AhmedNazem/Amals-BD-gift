import assert from 'node:assert/strict';

// Room Studio as the artist uses it: each wall position opens a picture picker; publishing asks first.
const studio = (page) => ({
  button: (name) => page.getByRole('button', { name, exact: true }),
  open: () => page.getByRole('link', { name: 'Room Studio', exact: true }).click(),
  leave: () => page.getByRole('link', { name: 'Your collection', exact: true }).click(),
  live: (base) => page.request.get(base + '/api/v1/gallery').then((r) => r.json()),
  wall: (position) => page.locator(`#wall-position-${position}`),
  async hang(position, title) {
    await this.wall(position).click();
    const picker = page.locator(`#wall-picker-${position}`);
    await picker.locator('[role=radio]').filter({ hasText: title }).first().click();
    await picker.waitFor({ state: 'detached' });
  },
});

export async function checkEntranceDraft({ page, base, work }) {
  const room = studio(page);
  const before = await room.live(base);
  await room.open();
  await room.hang(0, work.title);
  await room.hang(1, 'Leave empty');
  await room.button('Save draft').click();
  await page.getByText('Private draft saved.', { exact: true }).waitFor();
  await page.reload({ waitUntil: 'domcontentloaded' });
  // The studio first draws the live room, then her saved draft once it has loaded.
  await room.wall(0).filter({ hasText: work.title }).waitFor({ timeout: 15000 });
  await room.wall(1).filter({ hasText: 'Leave empty' }).waitFor({ timeout: 15000 });
  assert.deepEqual((await room.live(base)).settings.roomLayout, before.settings.roomLayout);
  // A room showing a draft painting cannot be published, and the studio says why before she tries.
  assert.ok(await room.button('Publish room').isDisabled());
  await page.getByText('Publish the selected draft artwork before publishing the room.', { exact: true }).waitFor();
  await room.button('Walk through draft').click();
  const preview = page.frameLocator('iframe[title="Private room walkthrough"]');
  await preview.locator('.scene-surface canvas').waitFor();
  await preview.locator('.entrance-cover').waitFor({ state: 'detached', timeout: 45000 });
  await room.button('Back to editing').click();
  await room.leave();
}

export async function publishEntrance({ page, base, work }) {
  const room = studio(page);
  const before = await room.live(base);
  await room.open();
  await room.button('Publish room').click();
  const confirm = page.getByRole('alertdialog', { name: 'Publish this room?' });
  await confirm.getByRole('button', { name: 'Publish room', exact: true }).click();
  await page.getByText('Room published.', { exact: true }).first().waitFor();
  const gallery = await room.live(base);
  assert.equal(gallery.settings.roomLayout.entranceSlots[0], work.id);
  assert.equal(gallery.settings.roomLayout.entranceSlots[1], null);
  assert.deepEqual(gallery.artworks.map((a) => a.id), before.artworks.map((a) => a.id));
  await room.leave();
}

export async function restoreEntrance({ page, base }) {
  const room = studio(page);
  const live = await room.live(base);
  assert.equal(live.settings.roomLayout.entranceSlots[0], null);
  await room.open();
  await room.button('Restore previous room').click();
  await page.getByText('Previous room restored.', { exact: true }).waitFor();
  await room.leave();
}
