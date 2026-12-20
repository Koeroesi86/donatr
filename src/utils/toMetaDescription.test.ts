import toMetaDescription from "./toMetaDescription";

describe('toMetaDescription', () => {
  it('strips markdown and joins the lines', () => {
    expect(toMetaDescription('# Help\n\n- **food** and [blankets](https://example.com)\nsome_one@example.com'))
      .toBe('Help food and blankets some_one@example.com');
  });

  it('cuts long text at a word boundary', () => {
    const result = toMetaDescription('word '.repeat(100));

    expect(result.length).toBeLessThanOrEqual(160);
    expect(result.endsWith('word…')).toBe(true);
  });

  it('returns an empty text for an empty description', () => {
    expect(toMetaDescription(' \n ')).toBe('');
  });
});
