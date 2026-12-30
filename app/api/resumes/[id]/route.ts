import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { unlink } from 'fs/promises'
import type { ResumeStatus } from '@prisma/client'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { resolveResumeFilePath } from '@/lib/resumeStorage'

const VALID_STATUSES = new Set<ResumeStatus>([
  'PENDING',
  'PROCESSING',
  'COMPLETED',
  'FAILED',
])

type RouteContext = {
  params: Promise<{ id: string }>
}

async function getAuthorizedUser() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email) return null

  return prisma.user.findUnique({
    where: { email: session.user.email },
    select: { id: true, role: true },
  })
}

export async function GET(_req: Request, context: RouteContext) {
  try {
    const user = await getAuthorizedUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await context.params
    const resume = await prisma.resume.findFirst({
      where:
        user.role === 'ADMIN' || user.role === 'HR'
          ? { id }
          : { id, userId: user.id },
    })

    if (!resume) {
      return NextResponse.json({ error: 'Resume not found' }, { status: 404 })
    }

    return NextResponse.json({ data: resume })
  } catch (error) {
    console.error('Get resume error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch resume' },
      { status: 500 }
    )
  }
}

export async function PUT(req: Request, context: RouteContext) {
  try {
    const user = await getAuthorizedUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await context.params
    const body = await req.json()
    const { status, skills, experience, education, matchScore } = body

    if (status !== undefined && !VALID_STATUSES.has(status)) {
      return NextResponse.json(
        { error: 'Invalid resume status' },
        { status: 400 }
      )
    }

    const resume = await prisma.resume.findFirst({
      where: { id, userId: user.id },
    })

    if (!resume) {
      return NextResponse.json({ error: 'Resume not found' }, { status: 404 })
    }

    const updatedResume = await prisma.resume.update({
      where: { id },
      data: {
        status: status ?? resume.status,
        skills: Array.isArray(skills) ? skills : resume.skills,
        experience: typeof experience === 'string' ? experience : resume.experience,
        education: typeof education === 'string' ? education : resume.education,
        matchScore:
          typeof matchScore === 'number' ? matchScore : resume.matchScore,
        parsedAt: status === 'COMPLETED' ? new Date() : resume.parsedAt,
      },
    })

    return NextResponse.json({
      message: 'Resume updated successfully',
      data: updatedResume,
    })
  } catch (error) {
    console.error('Update resume error:', error)
    return NextResponse.json(
      { error: 'Failed to update resume' },
      { status: 500 }
    )
  }
}

export async function DELETE(_req: Request, context: RouteContext) {
  try {
    const user = await getAuthorizedUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await context.params
    const resume = await prisma.resume.findFirst({
      where: { id, userId: user.id },
    })

    if (!resume) {
      return NextResponse.json({ error: 'Resume not found' }, { status: 404 })
    }

    try {
      const filePath = resolveResumeFilePath(resume.fileUrl)
      await unlink(filePath)
    } catch {
      // File may already be missing on disk; continue removing DB record.
    }

    await prisma.resume.delete({
      where: { id },
    })

    return NextResponse.json({ message: 'Resume deleted successfully' })
  } catch (error) {
    console.error('Delete resume error:', error)
    return NextResponse.json(
      { error: 'Failed to delete resume' },
      { status: 500 }
    )
  }
}
