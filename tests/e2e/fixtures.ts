import {expect, test as base} from '@playwright/test';

// keeps the tests off the network (map tiles, address search) and fails them on uncaught errors
export const test = base.extend({
  page: async ({ page, baseURL }, use) => {
    const errors: Error[] = [];
    page.on('pageerror', (error) => errors.push(error));
    await page.route((url) => url.origin !== new URL(baseURL ?? '').origin, (route) => route.abort());
    await use(page);
    expect(errors).toEqual([]);
  },
});

export {expect};
