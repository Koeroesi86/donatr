import {getCookie, setCookie} from "./cookies";

const clearCookies = () => {
  for (const cookie of document.cookie.split(';')) {
    document.cookie = `${cookie.split('=')[0].trim()}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
  }
};

describe('cookies', () => {
  beforeEach(clearCookies);

  it('stores and reads a cookie', () => {
    setCookie('language', 'hu-HU', 1);

    expect(getCookie('language')).toBe('hu-HU');
  });

  it('finds the right cookie among several', () => {
    setCookie('mode', 'dark', 1);
    setCookie('language', 'en-US', 1);

    expect(getCookie('mode')).toBe('dark');
    expect(getCookie('language')).toBe('en-US');
  });

  it('returns undefined for a missing cookie', () => {
    expect(getCookie('missing')).toBeUndefined();
  });

  it('does not match cookies whose name only ends the same', () => {
    setCookie('xmode', 'dark', 1);

    expect(getCookie('mode')).toBeUndefined();
  });

  it('sets an expiry after the given days', () => {
    jest.useFakeTimers().setSystemTime(new Date('2024-01-01T00:00:00Z'));
    const cookieSetter = jest.spyOn(document, 'cookie', 'set');
    setCookie('mode', 'light', 2);

    expect(cookieSetter.mock.calls[0][0]).toBe('mode=light; expires=Wed, 03 Jan 2024 00:00:00 GMT; path=/');
    cookieSetter.mockRestore();
    jest.useRealTimers();
  });
});
