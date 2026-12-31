import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/rbac'

type RouteContext = {
  params: Promise<{ id: string }>
}

export async function GET(_req: Request, context: RouteContext) {
  try {
    const auth = await requireRole(['USER', 'HR', 'ADMIN'])
    if (auth.error) return auth.error

    const { id } = await context.params
    const resume = await prisma.resume.findFirst({
      where:
        auth.user.role === 'ADMIN' || auth.user.role === 'HR'
          ? { id }
          : { id, userId: auth.user.id },
      select: {
        id: true,
        status: true,
        skills: true,
        experience: true,
        education: true,
        matchScore: true,
        parsedAt: true,
      },
    })

    if (!resume) {
      return NextResponse.json({ error: 'Resume not found' }, { status: 404 })
    }

    return NextResponse.json({
      data: {
        status: resume.status,
        parsedData:
          resume.status === 'COMPLETED'
            ? {
                skills: resume.skills,
                experience: resume.experience,
                education: resume.education,
                matchScore: resume.matchScore,
                parsedAt: resume.parsedAt,
              }
            : undefined,
      },
    })
  } catch (error) {
    console.error('Get resume status error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch resume status' },
      { status: 500 }
    )
  }
}
