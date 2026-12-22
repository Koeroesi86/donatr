import http from "node:http";
import type {AddressInfo} from "node:net";
import type {RequestEvent, Worker} from "../../../src/types";

// stands in for the web server: hands real HTTP requests to a worker
export const serveWorker = async (worker: Worker) => {
  const server = http.createServer((request, response) => {
    const url = new URL(request.url ?? '/', 'http://localhost');

    worker({
      httpMethod: request.method as RequestEvent['httpMethod'],
      protocol: 'http',
      path: url.pathname,
      pathFragments: url.pathname.split('/').filter(Boolean),
      queryStringParameters: Object.fromEntries(url.searchParams),
      headers: request.headers as RequestEvent['headers'],
      remoteAddress: '127.0.0.1',
      bodyStream: request,
      rootPath: '/',
    }, ({ statusCode, headers, body }) => response.writeHead(statusCode, headers).end(body));
  });

  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));

  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}/`,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
};
