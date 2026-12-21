// filters that are left out are not sent at all, rather than as "undefined"
const withQuery = (url: string, params: object = {}): string => {
  const query = new URLSearchParams(Object.entries(params).filter(([, value]) => value !== undefined)).toString();

  return query ? `${url}?${query}` : url;
};

export default withQuery;
