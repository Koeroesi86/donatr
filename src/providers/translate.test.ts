import translate from "./translate";

describe('translate', () => {
  it('returns the text as it is, as machine translation is switched off', async () => {
    await expect(translate('Hello', 'hu')).resolves.toBe('Hello');
  });
});
