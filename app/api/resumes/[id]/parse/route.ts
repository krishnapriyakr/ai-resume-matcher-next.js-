import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { parseResumeWithAI } from '@/lib/aiParser'

type RouteContext = {
  params: Promise<{ id: string }>
}

export async function POST(_req: Request, context: RouteContext) {
  const { id } = await context.params
  let markedProcessing = false

  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const resume = await prisma.resume.findFirst({
      where: { id, userId: user.id },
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
