// Node's built-in fetch does not read HTTPS_PROXY/HTTP_PROXY. Most hosts (including
// Vercel) have direct internet access and never set these, so this is a no-op there.
// It only matters for testing inside a proxied sandbox.
let dispatcher;
function getDispatcher() {
  if (dispatcher !== undefined) return dispatcher;
  const proxyUrl = process.env.HTTPS_PROXY || process.env.https_proxy || null;
  if (!proxyUrl) { dispatcher = null; return dispatcher; }
  const { ProxyAgent } = require('undici');
  dispatcher = new ProxyAgent(proxyUrl);
  return dispatcher;
}

export function proxyFetch(url, options = {}) {
  const d = getDispatcher();
  return fetch(url, d ? { ...options, dispatcher: d } : options);
}
