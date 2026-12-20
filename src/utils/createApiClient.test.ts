/**
 * @jest-environment node
 */
import http from "node:http";
import {AddressInfo} from "node:net";
import createApiClient from "./createApiClient";

describe('createApiClient', () => {
  let server: http.Server;
  let client: ReturnType<typeof createApiClient>;

  // answers with the status named by the last path segment
  beforeAll((done) => {
    server = http.createServer((request, response) => {
      const status = Number(request.url?.split('/').pop());
      response.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify({ status }));
    });
    server.listen(0, () => {
      client = createApiClient(`http://localhost:${(server.address() as AddressInfo).port}/`);
      done();
    });
  });

  afterAll((done) => {
    server.close(done);
  });

  it('resolves a single resource', async () => {
    await expect(client.one('organisations', '200')).resolves.toEqual({ status: 200 });
  });

  it('resolves to undefined for a missing resource', async () => {
    await expect(client.one('organisations', '404')).resolves.toBeUndefined();
  });

  it('rejects other failures', async () => {
    await expect(client.one('organisations', '500')).rejects.toThrow('500');
  });
});
