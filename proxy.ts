import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'

function roleHome(role: unknown): string {
  if (role === 'ADMIN') return '/dashboard/admin'
  if (role === 'HR') return '/dashboard/hr'
  return '/dashboard'
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl
  const isApiRoute = pathname.startsWith('/api/')

  const token = await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET,
  })

  if (!token) {
    if (isApiRoute) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const loginUrl = new URL('/login', req.url)
    loginUrl.searchParams.set('callbackUrl', `${pathname}${req.nextUrl.search}`)
    return NextResponse.redirect(loginUrl)
  }

  const role = token.role

  // ADMIN-only API & dashboard routes
  if (pathname.startsWith('/api/admin') && role !== 'ADMIN') {
    return NextResponse.json(
      { error: 'Forbidden: Admin access required' },
      { status: 403 }
    )
  }

  if (pathname.startsWith('/dashboard/admin') && role !== 'ADMIN') {
    return NextResponse.redirect(new URL(roleHome(role), req.url))
  }

  // HR & ADMIN workspace routes
  if (pathname.startsWith('/dashboard/hr') && role !== 'HR' && role !== 'ADMIN') {
    return NextResponse.redirect(new URL(roleHome(role), req.url))
  }

  // Candidate-only resume upload and personal vault pages
  if (
    (pathname.startsWith('/dashboard/upload-resume') ||
      pathname.startsWith('/dashboard/resumes')) &&
    role !== 'USER'
  ) {
    return NextResponse.redirect(new URL(roleHome(role), req.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/resumes/:path*',
    '/jobs/:path*',
    '/matches/:path*',
    '/api/admin/:path*',
    '/api/resumes/:path*',
    '/api/jobs/:path*',
    '/api/match/:path*',
    '/api/applications/:path*',
    '/api/messages/:path*',
  ],
}
