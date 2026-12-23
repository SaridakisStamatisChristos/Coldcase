import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';

const problems: string[] = [];
test.beforeEach(({ page }) => {
  problems.length = 0;
  page.on('pageerror', (error) => problems.push(String(error)));
  page.on('console', (message) => {
    if (message.type() === 'error' || message.type() === 'warning') problems.push(message.text());
  });
});
test.afterEach(() => expect(problems).toEqual([]));

const sheet = (page: Page) => page.locator('#sheet');
const closeAll = async (page: Page): Promise<void> => {
  while (await sheet(page).evaluate((d) => (d as HTMLDialogElement).open)) await page.locator('.sheet-top button').click();
};
const tab = (page: Page, name: string) => page.locator('#tabs button', { hasText: name });
const start = async (page: Page, code: string): Promise<void> => {
  await page.goto(`/#${code}`);
  await page.getByRole('button', { name: 'Open the case' }).click();
};

test('a whole case can be solved by hand, using only what is on screen', async ({ page }) => {
  test.setTimeout(240_000);
  await start(page, '2.village.quiet-heron-412');
  // Search every place.
  for (let i = 0; i < 10; i++) {
    await page.locator('.spot').nth(i).click();
    while ((await page.locator('.glint').count()) > 0) {
      await page.locator('.glint').first().click();
      await expect(sheet(page).locator('h2')).toBeVisible();
      await closeAll(page);
    }
    await tab(page, 'Places').click();
  }
  // Ask everybody everything, then put all the evidence to them, twice over:
  // confessions bring new evidence against others.
  for (let round = 0; round < 2; round++) {
    await tab(page, 'People').click();
    for (let i = 0; i < 12; i++) {
      await page.locator('.person').nth(i).click();
      while ((await page.locator('.ask button:enabled').count()) > 0) await page.locator('.ask button:enabled').first().click();
      const slips = await page.locator('.evidence .slip').count();
      for (let k = 0; k < slips; k++) await page.locator('.evidence .slip').nth(k).click();
      await closeAll(page);
    }
  }
  // Follow the hints from there.
  let place = '';
  const weapons: string[] = [];
  for (let i = 0; i < 20; i++) {
    await page.locator('#menu').click();
    await page.getByRole('button', { name: 'Give me a hint' }).click();
    const text = (await sheet(page).locator('.big').textContent())!;
    if (text.includes('You have everything')) break;
    expect(text).toContain('You can rule out');
    await sheet(page).locator('.main').click();
    await sheet(page).getByRole('button', { name: 'Ruled out', exact: true }).click();
    await closeAll(page);
  }
  await closeAll(page);
  await tab(page, 'Clues').click();
  for (const slip of await page.locator('.slip').all()) {
    const text = (await slip.textContent())!;
    const where = /^(?:Drag marks|Where the body lay)(?: (.+))$/.exec(text)?.[1];
    if (where && (text.startsWith('Drag') || place === '')) place = where;
    const what = /^The (bread knife|altar candlestick|forge hammer|mooring rope|scalpel|bell cord)/.exec(text)?.[1];
    if (what) weapons.push(what);
  }
  expect(weapons.length).toBeGreaterThan(0);
  await tab(page, 'People').click();
  const left = page.locator('.person:not(.out):not(.dead) b');
  await expect(left).toHaveCount(1);
  const first = (await left.textContent())!.split(' ')[0]!;

  await page.locator('#accuse').click();
  const accuse = page.getByRole('button', { name: 'Make the accusation' });
  await expect(accuse).toBeDisabled();
  await sheet(page).locator('.chips .choice', { hasText: place }).click();
  await sheet(page).locator('.chips .choice', { hasText: weapons[0]! }).click();
  // One wrong name first.
  await sheet(page).locator('.faces .out .choice').first().click();
  await accuse.click();
  await expect(sheet(page).getByRole('status')).toContainText('walks free');
  await sheet(page).locator('.faces .choice', { hasText: first }).click();
  await accuse.click();
  // A second weapon may have been left lying about to fool us.
  if (weapons[1] && (await sheet(page).evaluate((d) => (d as HTMLDialogElement).open))) {
    await expect(sheet(page).getByRole('status')).toContainText('the weapon');
    await sheet(page).locator('.chips .choice', { hasText: weapons[1] }).click();
    await accuse.click();
  }
  await expect(page.getByRole('heading', { name: 'Case closed' })).toBeVisible();
  await expect(page.locator('.score')).toContainText('wrong accusation');
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Case closed' })).toBeVisible();
});

test('progress is kept, and each link has its own', async ({ page }) => {
  await start(page, '2.train.kept');
  await tab(page, 'People').click();
  await page.locator('.person:not(.dead)').first().click();
  await page.getByRole('button', { name: 'Where were you?' }).click();
  await closeAll(page);
  await page.reload();
  await expect(tab(page, 'Clues')).toContainText('1');
  await page.goto('about:blank');
  await page.goto('/#2.train.other');
  await expect(page.getByRole('button', { name: 'Open the case' })).toBeVisible();
  await page.goto('about:blank');
  await page.goto('/#2.train.kept');
  await expect(tab(page, 'Clues')).toContainText('1');
});

test('the timeline fills in and explains itself', async ({ page }) => {
  await start(page, '2.island.hours');
  await tab(page, 'Timeline').click();
  await expect(page.locator('.run')).toHaveCount(0);
  await tab(page, 'People').click();
  await page.locator('.person:not(.dead)').first().click();
  await page.getByRole('button', { name: 'Where were you?' }).click();
  await closeAll(page);
  await tab(page, 'Timeline').click();
  await page.locator('.run').first().click();
  await expect(sheet(page).locator('h2')).toContainText('19:00');
});

test('cards can be pinned, dragged and tied', async ({ page }) => {
  await start(page, '2.theatre.string');
  await tab(page, 'Board').click();
  await page.getByRole('button', { name: 'Pin everyone' }).click();
  await expect(page.locator('.card')).toHaveCount(12);
  const card = page.locator('.card').first();
  const from = (await card.boundingBox())!;
  await page.mouse.move(from.x + 60, from.y + 80);
  await page.mouse.down();
  await page.mouse.move(from.x + 120, from.y + 150, { steps: 5 });
  await page.mouse.up();
  const to = (await card.boundingBox())!;
  expect(to.x - from.x).toBeGreaterThan(45);
  await expect(sheet(page)).not.toBeVisible();
  await page.getByRole('button', { name: 'Tie string' }).click();
  await card.click({ position: { x: 30, y: 120 } });
  await page.locator('.card').nth(4).click();
  await expect(page.locator('.cork path')).toHaveCount(1);
  await page.reload();
  await tab(page, 'Board').click();
  await expect(page.locator('.cork path')).toHaveCount(1);
  await page.locator('.card').first().click({ position: { x: 30, y: 120 } });
  await expect(sheet(page)).toBeVisible();
});

test('every setting opens every room without a complaint', async ({ page }) => {
  for (const setting of ['village', 'train', 'island', 'theatre', 'circus']) {
    await page.goto('about:blank');
    await start(page, `2.${setting}.tour`);
    for (let i = 0; i < 10; i++) {
      await page.locator('.spot').nth(i).click();
      await expect(page.locator('.hot').first()).toBeVisible();
      const outside = await page.locator('.hot').evaluateAll((all) => all.filter((n) => {
        const b = n.getBoundingClientRect();
        return b.left + b.width / 2 < 0 || b.left + b.width / 2 > innerWidth;
      }).length);
      expect(outside).toBe(0);
      await tab(page, 'Places').click();
    }
  }
});

test('bad links lead to today’s case and say why', async ({ page }) => {
  for (const [hash, text] of [['2.village', 'incomplete'], ['1.village.x', 'different version'], ['2.moon.<img src=x onerror=alert(1)>', 'incomplete']] as const) {
    await page.goto('about:blank');
    await page.goto(`/#${hash}`);
    await expect(page.locator('#notice')).toContainText(text);
    await expect(page.locator('.meta')).toContainText('Today’s case');
  }
  await page.locator('#code').fill('https://example.org/coldcase/#2.theatre.velvet-key-9');
  await page.getByRole('button', { name: 'Open', exact: true }).click();
  await expect(page.locator('.meta')).toContainText('The Meridian');
  expect(new URL(page.url()).hash).toBe('#2.theatre.velvet-key-9');
});

test('giving up shows the replay, which plays and scrubs', async ({ page }) => {
  await start(page, '2.island.replay');
  await page.locator('#menu').click();
  await page.getByRole('button', { name: 'Give up' }).click();
  await page.getByRole('button', { name: 'Show me what happened' }).click();
  await expect(page.getByRole('heading', { name: 'What really happened' })).toBeVisible();
  await expect(page.locator('.why').first().locator('li')).toHaveCount(10);
  const scrub = page.getByLabel('Time in the replay');
  await page.getByRole('button', { name: 'Play the evening' }).click();
  await expect.poll(async () => Number(await scrub.inputValue())).toBeGreaterThan(1);
  await page.getByRole('button', { name: 'Pause' }).click();
  await page.locator('.moments button').last().click();
  await expect.poll(async () => Number(await scrub.inputValue())).toBeGreaterThan(20);
});

test('saves the replay as a video', async ({ page, isMobile }) => {
  test.skip(isMobile, 'phones use the share sheet');
  test.setTimeout(420_000);
  await start(page, '2.village.film');
  await page.locator('#menu').click();
  await page.getByRole('button', { name: 'Give up' }).click();
  await page.getByRole('button', { name: 'Show me what happened' }).click();
  const video = page.getByRole('button', { name: 'Save video' });
  await video.click();
  await page.getByRole('button', { name: /Stop/ }).click();
  await expect(page.locator('#notice')).toContainText('Nothing was saved');
  const download = page.waitForEvent('download', { timeout: 400_000 });
  await video.click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/^coldcase-film\.(mp4|webm)$/);
  expect((await readFile((await file.path())!)).length).toBeGreaterThan(500_000);
});

test('fits the screen, with targets big enough to tap', async ({ page }) => {
  await start(page, '2.village.fits');
  for (const name of ['Places', 'People', 'Clues', 'Timeline', 'Board']) {
    await tab(page, name).click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), name).toBeLessThanOrEqual(0);
  }
  for (const button of await page.locator('#tabs button, #bar button').all())
    expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
});

test('everything works from the keyboard', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop only');
  await start(page, '2.theatre.keys');
  await page.locator('.spot').first().focus();
  await page.keyboard.press('Enter');
  await page.locator('.hot').first().focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Escape');
  await expect(sheet(page)).not.toBeVisible();
  await page.locator('#accuse').focus();
  await page.keyboard.press('Enter');
  await sheet(page).locator('input[name=who]').first().focus();
  await page.keyboard.press('ArrowRight');
  await expect(sheet(page).locator('input[name=who]').nth(1)).toBeChecked();
});
