import { NextResponse } from 'next/server'
import { unlink } from 'fs/promises'
import type { ResumeStatus } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/rbac'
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
    // Only the owning Candidate (USER) can edit resume fields (matchScore is server-computed)
    const auth = await requireRole(['USER'])
    if (auth.error) return auth.error

    const { id } = await context.params
    const body = await req.json()
    const { status, skills, experience, education } = body

    if (status !== undefined && !VALID_STATUSES.has(status)) {
      return NextResponse.json(
        { error: 'Invalid resume status' },
        { status: 400 }
      )
    }

    const resume = await prisma.resume.findFirst({
      where: { id, userId: auth.user.id },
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
    // Owning Candidate (USER) or overseeing ADMIN can delete a resume; HR cannot
    const auth = await requireRole(['USER', 'ADMIN'])
    if (auth.error) return auth.error

    const { id } = await context.params
    const resume = await prisma.resume.findFirst({
      where:
        auth.user.role === 'ADMIN'
          ? { id }
          : { id, userId: auth.user.id },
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
