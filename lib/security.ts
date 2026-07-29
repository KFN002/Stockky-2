const LOCAL_HOSTS = ['localhost', '127.0.0.1', '[::1]'] as const

export const MAX_REQUEST_URL_LENGTH = 4_096
export const MAX_REQUEST_BODY_BYTES = 65_536

export type RequestRejection = {
  status: 400 | 403 | 405 | 413 | 414 | 421
  message: string
}

export type RequestMetadata = {
  method: string
  host: string | null
  urlLength: number
  fetchSite: string | null
  contentLength: string | null
}

const normalizeHostname = (value: string): string | null => {
  const candidate = value.trim().toLowerCase()
  if (!candidate || candidate.length > 255 || /[\u0000-\u0020\u007f]/.test(candidate)) {
    return null
  }

  try {
    const parsed = new URL(`http://${candidate}`)
    if (parsed.username || parsed.password || parsed.pathname !== '/' || parsed.search || parsed.hash) {
      return null
    }

    const rawHostname = candidate.startsWith('[')
      ? candidate.slice(0, candidate.indexOf(']') + 1)
      : candidate.split(':', 1)[0]
    const normalizedRawHostname = rawHostname.endsWith('.')
      ? rawHostname.slice(0, -1)
      : rawHostname
    const normalizedParsedHostname = parsed.hostname.endsWith('.')
      ? parsed.hostname.slice(0, -1)
      : parsed.hostname

    // URL parsers accept alternate numeric IP formats such as 2130706433 and
    // 0177.0.0.1. Requiring the written and parsed hostnames to agree prevents
    // those aliases from bypassing the explicit host allowlist.
    if (normalizedRawHostname !== normalizedParsedHostname) return null

    return normalizedParsedHostname
  } catch {
    return null
  }
}

export const getAllowedHosts = (configuredHosts = process.env.ALLOWED_HOSTS): ReadonlySet<string> => {
  const hosts = new Set<string>(LOCAL_HOSTS)

  for (const configuredHost of configuredHosts?.split(',') ?? []) {
    const normalized = normalizeHostname(configuredHost)
    if (normalized) hosts.add(normalized)
  }

  return hosts
}

export const evaluateRequest = (
  request: RequestMetadata,
  allowedHosts = getAllowedHosts(),
): RequestRejection | null => {
  const method = request.method.toUpperCase()
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    return { status: 405, message: 'Method not allowed' }
  }

  const hostname = request.host ? normalizeHostname(request.host) : null
  if (!hostname || !allowedHosts.has(hostname)) {
    return { status: 421, message: 'Unrecognized host' }
  }

  if (request.urlLength > MAX_REQUEST_URL_LENGTH) {
    return { status: 414, message: 'Request target too long' }
  }

  if (request.fetchSite?.toLowerCase() === 'cross-site') {
    return { status: 403, message: 'Cross-site requests are not accepted' }
  }

  if (request.contentLength !== null) {
    if (!/^\d+$/.test(request.contentLength)) {
      return { status: 400, message: 'Invalid content length' }
    }

    const contentLength = Number(request.contentLength)
    if (!Number.isSafeInteger(contentLength) || contentLength > MAX_REQUEST_BODY_BYTES) {
      return { status: 413, message: 'Request body too large' }
    }
  }

  return null
}

export const createContentSecurityPolicy = (nonce: string, development = false): string => {
  if (!/^[A-Za-z0-9+/=_-]{16,128}$/.test(nonce)) {
    throw new Error('Refusing to create a CSP with an invalid nonce')
  }

  const scriptSources = [
    "'self'",
    `'nonce-${nonce}'`,
    "'strict-dynamic'",
    ...(development ? ["'unsafe-eval'"] : []),
  ]

  return [
    "default-src 'self'",
    "base-uri 'none'",
    "child-src 'none'",
    "connect-src 'self'",
    "font-src 'self'",
    "form-action 'none'",
    "frame-ancestors 'none'",
    "frame-src 'none'",
    "img-src 'self' data: blob:",
    "manifest-src 'self'",
    "media-src 'none'",
    "object-src 'none'",
    `script-src ${scriptSources.join(' ')}`,
    "script-src-attr 'none'",
    "style-src 'self' 'unsafe-inline'",
    "worker-src 'none'",
  ].join('; ')
}
