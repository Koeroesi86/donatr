// fetch resolves whatever the status is, this rejects unless it is a success or explicitly accepted
const fetchOk = async (url: string, init?: RequestInit, accepted: number[] = []): Promise<Response> => {
  const response = await fetch(url, init);

  if (!response.ok && !accepted.includes(response.status)) {
    throw new Error(`Request failed with status code ${response.status}`);
  }

  return response;
};

export default fetchOk;
