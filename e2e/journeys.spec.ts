import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';

/** Signs in to an account with made-up papers that only the tests use. The website has no button for it. */
async function signInWithSamples(page: Page, baseURL = '') {
  const answer = await page.request.post('/api/auth/demo', { headers: { Origin: new URL(baseURL).origin } });
  expect(answer.ok()).toBe(true);
}

test('a link with one download gives the file once, then refuses', async ({ browser, page, baseURL }) => {
  await signInWithSamples(page, baseURL);
  await page.goto('/home');
  await page.getByRole('link', { name: 'Open vault' }).click();
  await page.getByRole('link', { name: /Health insurance policy/ }).click();
  await page.getByRole('button', { name: 'Share', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByLabel('Downloads allowed')).toHaveValue('1');
  await dialog.getByRole('button', { name: 'Create link' }).click();
  await expect(dialog.getByText('Your link is ready')).toBeVisible();
  const url = await dialog.getByLabel('Share link').inputValue();

  // The receiver has no account: a separate browser context shares no cookies with the sender.
  const receiver = await (await browser.newContext()).newPage();
  await receiver.goto(url);
  await expect(receiver.getByRole('heading', { name: 'Health insurance policy' })).toBeVisible();
  const downloading = receiver.waitForEvent('download');
  await receiver.getByRole('button', { name: 'Download' }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toBe('Health insurance policy.pdf');
  expect(await readFile(await download.path())).toEqual(
    await readFile('server/sample-files/health-insurance.pdf'),
  );

  // The second try is refused.
  await receiver.goto(url);
  await expect(receiver.getByText('This link has no downloads left')).toBeVisible();
  await expect(receiver.getByRole('button', { name: 'Download' })).toHaveCount(0);

  // The sender sees what happened.
  await page.goto('/home');
  const downloads = page.getByRole('listitem').filter({ hasText: 'file downloaded' });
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

test('a folder is orange while its link is open and turns blue when it is cancelled', async ({ page, baseURL }) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await signInWithSamples(page, baseURL);
  await page.goto('/home');
  await expect(page.getByRole('heading', { name: '2 links are open' })).toBeVisible();

  const paper = page.getByRole('region', { name: 'Class 12 marksheet' });
  const front = paper.locator('.bg-front').first();
  await expect(front).toHaveCSS('background-color', 'rgb(255, 139, 61)');

  await paper.getByRole('button', { name: 'Cancel link' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Cancel link' }).click();
  await expect(paper.getByText('Link cancelled')).toBeVisible();
  await expect(front).toHaveCSS('background-color', 'rgb(51, 66, 127)');
  await expect(page.getByRole('heading', { name: '1 link is open' })).toBeVisible();
});
