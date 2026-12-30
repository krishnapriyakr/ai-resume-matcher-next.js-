import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

type RouteContext = {
  params: Promise<{ id: string }>
}

export async function GET(_req: Request, context: RouteContext) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true, role: true },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const { id } = await context.params
    const resume = await prisma.resume.findFirst({
      where:
        user.role === 'ADMIN' || user.role === 'HR'
          ? { id }
          : { id, userId: user.id },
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
