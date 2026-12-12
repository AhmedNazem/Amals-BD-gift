import { describe, expect, it } from 'vitest';
import { holdIdleConnections } from '../apps/api/src/keep-alive';

describe('idle connections to the API', () => {
  it('outlast the proxy and load balancer, so a reused connection is never closed under a request', () => {
    const server = { keepAliveTimeout: 5000, headersTimeout: 60000 };
    holdIdleConnections(server);
    // Node's default agent (the website's proxy) drops idle sockets after 5 s; load balancers after up to 60 s.
    expect(server.keepAliveTimeout).toBeGreaterThan(60_000);
    expect(server.headersTimeout).toBeGreaterThan(server.keepAliveTimeout);
  });
});
