import {securityHeaders} from "./security-headers";

describe('securityHeaders', () => {
  it('keeps the page from being sniffed or framed by other sites', () => {
    expect(securityHeaders).toMatchObject({
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'SAMEORIGIN',
    });
    expect(securityHeaders['Content-Security-Policy']).toContain("frame-ancestors 'self'");
  });

  it('does not restrict scripts, which the inline analytics and initial state need', () => {
    expect(securityHeaders['Content-Security-Policy']).not.toMatch(/script-src|default-src/);
  });
});
