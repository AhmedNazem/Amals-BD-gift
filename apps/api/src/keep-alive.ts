/**
 * Node closes an idle keep-alive connection after 5 s, the same moment the website's proxy (Node's default agent)
 * reuses it, so a request now and then met a reset. Holding idle connections longer than any client means the
 * client always lets go first. 65 s also outlasts a 60 s load balancer in front of the API.
 */
export function holdIdleConnections(server: { keepAliveTimeout: number; headersTimeout: number }) {
  server.keepAliveTimeout = 65_000;
  server.headersTimeout = 66_000;
}
