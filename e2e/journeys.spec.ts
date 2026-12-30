import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test('a link with one download gives the file once, then refuses', async ({ browser, page }) => {
  // The sender starts a demo and shares a document.
  await page.goto('/');
  await page.getByRole('button', { name: 'Try demo' }).first().click();
  await expect(page.getByText('You are in the demo')).toBeVisible();

  await page.getByRole('link', { name: 'Open vault' }).click();
  await page.getByRole('link', { name: /Health insurance policy/ }).click();
  await page.getByRole('button', { name: 'Share' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByLabel('Downloads allowed')).toHaveValue('1');
  await dialog.getByRole('button', { name: 'Create link' }).click();
  await expect(dialog.getByText('Copy your link now')).toBeVisible();
  const url = await dialog.getByRole('textbox').inputValue();

  // The receiver has no account: a separate browser context shares no cookies with the sender.
  const receiver = await (await browser.newContext()).newPage();
  await receiver.goto(url);
  await expect(receiver.getByText('Health insurance policy.pdf')).toBeVisible();
  const downloading = receiver.waitForEvent('download');
  await receiver.getByRole('button', { name: 'Download' }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toBe('Health insurance policy.pdf');
  expect(await readFile(await download.path())).toEqual(
    await readFile('server/sample-files/health-insurance.pdf'),
  );

  // The second try is refused.
  await receiver.goto(url);
  await expect(receiver.getByRole('heading', { name: 'This link has no downloads left' })).toBeVisible();
  await expect(receiver.getByRole('button', { name: 'Download' })).toHaveCount(0);

  // The sender sees what happened.
  await page.goto('/home');
  const downloads = page.getByRole('listitem').filter({ hasText: 'File downloaded' });
  await expect(downloads.filter({ hasText: 'Health insurance policy' })).toBeVisible();
});

for (const start of ['/', '/login']) {
  test(`the privacy policy and terms open from ${start} without an account`, async ({ page }) => {
    for (const title of ['Privacy policy', 'Terms of service']) {
      await page.goto(start);
      await page.getByRole('link', { name: title }).click();
      await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();

      // Going back must show the first page again, not an empty screen.
      await page.goBack();
      await expect(page.getByRole('link', { name: title })).toBeVisible();
    }
  });
}

test('paper boats stay bright in dark mode', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.goto('/');
  const boat = page.getByRole('img', { name: /sails away as a boat/ }).locator('svg path').nth(2);
  await expect(boat).toHaveCSS('fill', 'rgb(220, 232, 255)');
});
