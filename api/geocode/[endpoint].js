import { proxyGeoapifyRequest } from '../_geoapify.js';

export default async function handler(req, res) {
  if (req.method && req.method !== 'GET') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  const parsedUrl = new URL(req.url || '/', 'http://localhost');
  const queryEndpoint =
    req.query?.endpoint || parsedUrl.pathname.split('/').filter(Boolean).pop() || '';

  const apiKey = process.env.GEOAPIFY_API_KEY || '';
  const result = await proxyGeoapifyRequest({
    endpoint: String(queryEndpoint),
    searchParams: parsedUrl.searchParams,
    apiKey,
  });

  res.statusCode = result.status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (result.status === 200) {
    res.setHeader('Cache-Control', 'public, s-maxage=300, max-age=300');
  } else {
    res.setHeader('Cache-Control', 'no-store');
  }
  res.end(JSON.stringify(result.body));
}
