import {AxeBuilder} from '@axe-core/playwright';
import type {Page} from '@playwright/test';
import {accessCode} from './seed.mts';
import {expect, test} from './fixtures.ts';

const pages = [
  ['home', '/'],
  ['organisations', '/organisations'],
  ['organisation', '/organisations/org-1'],
  ['locations', '/locations'],
  ['location', '/locations/loc-1'],
  ['needs', '/needs'],
  ['about', '/about'],
  ['contact', '/contact'],
  ['edit login', '/edit'],
  ['editor', `/edit/${accessCode}`],
  ['not found', '/this-does-not-exist'],
];

const setups = [
  ['light, desktop', { colorScheme: 'light', viewport: { width: 1280, height: 800 } }],
  ['dark, desktop', { colorScheme: 'dark', viewport: { width: 1280, height: 800 } }],
  ['light, mobile', { colorScheme: 'light', viewport: { width: 390, height: 844 } }],
  ['dark, mobile', { colorScheme: 'dark', viewport: { width: 390, height: 844 } }],
] as const;

const expectNoViolations = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();

  expect(violations.map(({ id, help, nodes }) => ({
    id,
    help,
    targets: nodes.map((node) => node.target),
    html: nodes.map((node) => node.html),
  }))).toEqual([]);
};

for (const [setup, options] of setups) {
  test.describe(setup, () => {
    test.use(options);

    for (const [name, path] of pages) {
      test(`${name} page has no detectable accessibility violations`, async ({ page }) => {
        await page.goto(path);
        await page.waitForLoadState('networkidle');

        await expectNoViolations(page);
      });
    }
  });
}

for (const [setup, options] of [setups[0], setups[1]]) {
  test.describe(`open language menu, ${setup}`, () => {
    test.use(options);

    test('has no detectable accessibility violations', async ({ page }) => {
      await page.goto('/');
      await page.getByRole('button', { name: /language/i }).click();
      await expect(page.getByRole('menu')).toBeVisible();

      await expectNoViolations(page);
    });
  });
}

for (const [setup, options] of [setups[2], setups[3]]) {
  test.describe(`open menu, ${setup}`, () => {
    test.use(options);

    test('has no detectable accessibility violations', async ({ page }) => {
      await page.goto('/');
      await page.getByRole('button', { name: 'menu', exact: true }).click();
      await expect(page.getByRole('navigation', { name: /main/i })).toBeVisible();

      await expectNoViolations(page);
    });
  });
}
