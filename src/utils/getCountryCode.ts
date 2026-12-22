/** language-only locales whose code is not also a country code */
const languageCountries: Record<string, string> = {
  en: 'gb',
};

const getCountryCode = (locale: string): string => {
  const code = (locale.split('-').pop() ?? '').toLowerCase();

  return languageCountries[code] ?? code;
};

export default getCountryCode;
