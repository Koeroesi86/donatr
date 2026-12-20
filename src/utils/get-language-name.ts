const getLanguageName = (locale: string, availableLocales: string[]): string => {
  const [language] = locale.split('-');
  // the region is only named when it is what tells two translations apart
  const isShared = availableLocales.includes(locale)
    && availableLocales.filter((id) => id.split('-')[0] === language).length > 1;
  const code = isShared ? locale : language;
  const name = new Intl.DisplayNames([language], { type: 'language' }).of(code) ?? code;

  return name.charAt(0).toLocaleUpperCase(language) + name.slice(1);
};

export default getLanguageName;
