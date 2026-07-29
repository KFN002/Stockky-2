import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import {
  createContentSecurityPolicy,
  evaluateRequest,
  getAllowedHosts,
} from '@/lib/security'

const allowedHosts = getAllowedHosts()
const development = process.env.NODE_ENV !== 'production'

const addDynamicSecurityHeaders = (response: NextResponse, nonce: string): NextResponse => {
  response.headers.set('Content-Security-Policy', createContentSecurityPolicy(nonce, development))
  response.headers.set('Cache-Control', 'no-store, max-age=0')

  if (process.env.SECURE_TRANSPORT === 'true') {
    response.headers.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains')
  }

  return response
}

export function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64')
  const rejection = evaluateRequest(
    {
      method: request.method,
      host: request.headers.get('host'),
      urlLength: request.url.length,
      fetchSite: request.headers.get('sec-fetch-site'),
      contentLength: request.headers.get('content-length'),
    },
    allowedHosts,
  )

  if (rejection) {
    const response = new NextResponse(rejection.message, {
      status: rejection.status,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
      },
    })
    if (rejection.status === 405) response.headers.set('Allow', 'GET, HEAD, OPTIONS')
    return addDynamicSecurityHeaders(response, nonce)
  }

  if (request.method === 'OPTIONS') {
    return addDynamicSecurityHeaders(
      new NextResponse(null, {
        status: 204,
        headers: { Allow: 'GET, HEAD, OPTIONS' },
      }),
      nonce,
    )
  }

  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-nonce', nonce)
  requestHeaders.delete('x-middleware-subrequest')
  requestHeaders.delete('x-middleware-prefetch')

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  })

  return addDynamicSecurityHeaders(response, nonce)
}

export const config = {
  matcher: [
    {
      source: '/((?!_next/static|_next/image|favicon.ico|icon.svg|icon-light-32x32.png|icon-dark-32x32.png|apple-icon.png).*)',
    },
  ],
}
