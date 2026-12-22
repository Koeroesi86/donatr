import {expect, test} from './fixtures.ts';

test.describe('first visit with a dark system theme', () => {
  test.use({ colorScheme: 'dark' });

  test('hydrates the server markup without a mismatch and applies the theme', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));

    await page.goto('/');

    await expect(page.locator('#server-css')).toHaveCount(0);
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(8, 31, 30)');
    expect(errors.filter((error) => /hydrat/i.test(error))).toEqual([]);
  });
});

test('keeps the server styles until the client has taken over', async ({ page }) => {
  await page.route('**/static/bundle.js', (route) => route.abort());
  await page.goto('/');

  await expect(page.locator('#server-css')).toHaveCount(1);
  await expect(page.locator('svg[viewBox="0 0 420 340"]')).toHaveCSS('width', '420px');
});
