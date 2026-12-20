import {expect, test} from './fixtures.ts';

test('leads from the organisations to a location and its needs', async ({ page }) => {
  await page.goto('/organisations');
  await page.getByRole('link', { name: /Red Cross/ }).first().click();

  await expect(page).toHaveURL(/\/organisations\/org-1$/);
  await page.getByRole('link', { name: /North Branch/ }).first().click();

  await expect(page).toHaveURL(/\/locations\/loc-1$/);
  await expect(page.getByText('Blankets').first()).toBeVisible();
});

test('lists the needs', async ({ page }) => {
  await page.goto('/needs');

  await expect(page.getByText('Blankets').first()).toBeVisible();
});

test('answers 404 for a page which does not exist', async ({ page }) => {
  const response = await page.goto('/this-does-not-exist');

  expect(response?.status()).toBe(404);
});
