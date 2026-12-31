import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/rbac'

const createHrSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(120, 'Name is too long'),
  email: z.string().trim().toLowerCase().email('Please enter a valid work email'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(128, 'Password is too long'),
})

export async function GET() {
  try {
    const auth = await requireRole(['ADMIN'])
    if (auth.error) return auth.error

    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        _count: {
          select: { resumes: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ users })
  } catch (error) {
    console.error('Get users error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireRole(['ADMIN'])
    if (auth.error) return auth.error

    const body = await request.json()
    const parsed = createHrSchema.safeParse(body)

    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message || 'Invalid HR account data'
      return NextResponse.json({ error: message }, { status: 400 })
    }

    const { name, email, password } = parsed.data

    const existingUser = await prisma.user.findUnique({ where: { email } })
    if (existingUser) {
      return NextResponse.json(
        { error: 'A user already exists with this email' },
        { status: 409 }
      )
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    // ADMIN provisioning via /api/admin/users ALWAYS creates an HR account.
    // Any client-supplied `role` field is intentionally stripped by createHrSchema.
    const hrUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: 'HR',
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        _count: {
          select: { resumes: true },
        },
      },
    })

    return NextResponse.json(
      {
        message: 'HR account created successfully',
        user: hrUser,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Create HR error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
