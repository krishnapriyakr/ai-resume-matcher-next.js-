import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { readFile } from 'fs/promises'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { resolveResumeFilePath } from '@/lib/resumeStorage'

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
      select: { fileName: true, fileType: true, fileUrl: true },
    })

    if (!resume) {
      return NextResponse.json({ error: 'Resume not found' }, { status: 404 })
    }

    const filePath = resolveResumeFilePath(resume.fileUrl)
    const fileBuffer = await readFile(filePath)

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        'Content-Type': resume.fileType || 'application/octet-stream',
        'Content-Disposition': `inline; filename="${resume.fileName.replace(/"/g, '')}"`,
        'Cache-Control': 'private, max-age=0, must-revalidate',
      },
    })
  } catch (error) {
    console.error('File download error:', error)
    return NextResponse.json({ error: 'File not available' }, { status: 404 })
  }
}
