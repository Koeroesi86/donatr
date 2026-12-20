import {expect, test} from './fixtures.ts';
import {accessCode} from './seed.mts';

test('publishes a need added with an access code', async ({ page }) => {
  // unique, so that a retry does not find the one of the attempt before
  const need = `Water ${Date.now()}`;

  await page.goto('/edit');
  await page.getByLabel('Access code').fill(accessCode);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByRole('button', { name: 'North Branch' }).click();
  await page.getByLabel('Add needed donation').fill(need);
  await page.getByRole('button', { name: 'Add', exact: true }).click();

  await expect(page.getByText('All changes saved')).toBeVisible();

  await page.goto('/locations/loc-1');

  await expect(page.getByText(need).first()).toBeVisible();
});

test('does not sign in with an unknown code', async ({ page }) => {
  await page.goto('/edit');
  await page.getByLabel('Access code').fill('unknown');
  const answer = page.waitForResponse((response) => response.url().endsWith('/api/resolve-access/unknown'));
  await page.getByRole('button', { name: 'Sign in' }).click();

  expect((await answer).status()).toBe(404);
  await expect(page).toHaveURL(/\/edit$/);
});
