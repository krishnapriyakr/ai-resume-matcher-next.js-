import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import type { Role } from '@prisma/client'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export type AppRole = Role

export const ROLE_HOME_PATH: Record<AppRole, string> = {
  ADMIN: '/dashboard/admin',
  HR: '/dashboard/hr',
  USER: '/dashboard',
}

export function getRoleHomePath(role?: string | null): string {
  if (role === 'ADMIN' || role === 'HR' || role === 'USER') {
    return ROLE_HOME_PATH[role]
  }
  return '/dashboard'
}

/**
 * Prevent open redirects by allowing only same-origin relative paths.
 */
export function safeCallbackUrl(
  rawUrl: string | null | undefined,
  fallback = '/dashboard'
): string {
  if (!rawUrl || typeof rawUrl !== 'string') return fallback
  const trimmed = rawUrl.trim()
  if (!trimmed.startsWith('/')) return fallback
  if (trimmed.startsWith('//') || trimmed.startsWith('/\\')) return fallback
  return trimmed
}

export function isGoogleAuthConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() &&
      process.env.GOOGLE_CLIENT_SECRET?.trim()
  )
}

export async function getCurrentUser() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email) return null

  return prisma.user.findUnique({
    where: { email: session.user.email.trim().toLowerCase() },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      image: true,
    },
  })
}

export async function requireAuth() {
  const user = await getCurrentUser()
  if (!user) {
    return {
      error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    }
  }
  return { user }
}

export async function requireRole(allowedRoles: AppRole[]) {
  const user = await getCurrentUser()
  if (!user) {
    return {
      error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    }
  }

  if (!allowedRoles.includes(user.role)) {
    return {
      error: NextResponse.json(
        { error: 'Forbidden: Insufficient permissions' },
        { status: 403 }
      ),
    }
  }

  return { user }
}
