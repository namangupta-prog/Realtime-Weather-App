import https from 'node:https';

const GEOAPIFY_HOST = 'api.geoapify.com';

export const ALLOWED_GEOAPIFY_ENDPOINTS = new Set(['autocomplete', 'search']);

const FORWARDED_QUERY_PARAMS = ['text', 'limit', 'lang', 'format', 'bias', 'filter', 'type'];

function sanitizeUpstreamMessage(message, apiKey) {
  if (typeof message !== 'string') return 'Geocoding service request failed.';
  if (!apiKey) return message;
  return message.split(apiKey).join('[REDACTED]');
}

function requestJsonHttps(pathAndQuery, timeoutMs = 15000) {
  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        hostname: GEOAPIFY_HOST,
        port: 443,
        path: pathAndQuery,
        method: 'GET',
        family: 4,
        agent: false,
        headers: {
          Accept: 'application/json',
          Connection: 'close',
        },
        timeout: timeoutMs,
      },
      (res) => {
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => {
          resolve({
            status: res.statusCode || 502,
            text: Buffer.concat(chunks).toString('utf8'),
          });
        });
      }
    );

    req.on('timeout', () => {
      req.destroy(new Error('Upstream geocoding request timed out'));
    });
    req.on('error', reject);
    req.end();
  });
}

export async function proxyGeoapifyRequest({ endpoint, searchParams, apiKey }) {
  if (!ALLOWED_GEOAPIFY_ENDPOINTS.has(endpoint)) {
    return {
      status: 404,
      body: { error: 'Unsupported geocoding endpoint.' },
    };
  }

  const trimmedKey = typeof apiKey === 'string' ? apiKey.trim() : '';
  if (!trimmedKey) {
    return {
      status: 503,
      body: {
        error: 'Geoapify API key is not configured on the server.',
        code: 'MISSING_API_KEY',
      },
    };
  }

  const rawText = (searchParams.get('text') || '').trim();
  if (rawText.length < 2) {
    return {
      status: 400,
      body: { error: 'Query parameter "text" must be at least 2 characters.' },
    };
  }

  const upstreamParams = new URLSearchParams();
  for (const key of FORWARDED_QUERY_PARAMS) {
    const val = searchParams.get(key);
    if (val != null && val !== '') {
      upstreamParams.set(key, val);
    }
  }

  const parsedLimit = Number(upstreamParams.get('limit'));
  const clampedLimit = Number.isFinite(parsedLimit)
    ? Math.min(100, Math.max(1, Math.round(parsedLimit)))
    : 20;
  upstreamParams.set('limit', String(clampedLimit));
  upstreamParams.set('format', 'json');
  if (!upstreamParams.has('lang')) {
    upstreamParams.set('lang', 'en');
  }
  upstreamParams.set('apiKey', trimmedKey);

  const pathAndQuery = `/v1/geocode/${endpoint}?${upstreamParams.toString()}`;

  try {
    let upstream;
    try {
      upstream = await requestJsonHttps(pathAndQuery, 15000);
    } catch {
      upstream = await requestJsonHttps(pathAndQuery, 15000);
    }

    let parsedBody;
    try {
      parsedBody = JSON.parse(upstream.text);
    } catch {
      parsedBody = null;
    }

    if (upstream.status < 200 || upstream.status >= 300) {
      const safeError =
        upstream.status === 401 || upstream.status === 403
          ? 'Geoapify API authentication failed on the server.'
          : upstream.status === 429
            ? 'Geocoding rate limit reached. Please try again shortly.'
            : sanitizeUpstreamMessage(
                parsedBody?.message || parsedBody?.error || 'Geocoding service error.',
                trimmedKey
              );

      return {
        status: upstream.status,
        body: {
          error: safeError,
          statusCode: upstream.status,
        },
      };
    }

    return {
      status: 200,
      body: parsedBody || { results: [] },
    };
  } catch (err) {
    return {
      status: 502,
      body: {
        error: sanitizeUpstreamMessage(
          err?.message || 'Could not reach Geoapify geocoding service.',
          trimmedKey
        ),
      },
    };
  }
}
