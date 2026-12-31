import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/rbac'
import { parseResumeWithAI } from '@/lib/aiParser'

type RouteContext = {
  params: Promise<{ id: string }>
}

export async function POST(_req: Request, context: RouteContext) {
  const { id } = await context.params
  let markedProcessing = false

  try {
    // Only the owning Candidate (USER) triggers AI parsing on their resume
    const auth = await requireRole(['USER'])
    if (auth.error) return auth.error

    const resume = await prisma.resume.findFirst({
      where: { id, userId: auth.user.id },
    })

    if (!resume) {
      return NextResponse.json({ error: 'Resume not found' }, { status: 404 })
    }

    if (resume.status === 'COMPLETED') {
      return NextResponse.json({
        message: 'Resume already parsed',
        data: resume,
      })
    }

    await prisma.resume.update({
      where: { id },
      data: { status: 'PROCESSING' },
    })
    markedProcessing = true

    const parsedData = await parseResumeWithAI(resume.fileUrl)

    const updatedResume = await prisma.resume.update({
      where: { id },
      data: {
        status: 'COMPLETED',
        skills: parsedData.skills,
        experience: parsedData.experience,
        education: parsedData.education,
        parsedText: parsedData.rawText,
        parsedAt: new Date(),
        matchScore: 0,
      },
    })

    return NextResponse.json({
      message: 'Resume parsed successfully',
      data: {
        ...updatedResume,
        summary: parsedData.summary,
      },
    })
  } catch (error) {
    console.error('Parse error:', error)

    if (markedProcessing) {
      await prisma.resume
        .update({
          where: { id },
          data: { status: 'FAILED' },
        })
        .catch(() => undefined)
    }

    const message =
      error instanceof Error ? error.message : 'Failed to parse resume'

    return NextResponse.json({ error: message }, { status: 500 })
  }
}
