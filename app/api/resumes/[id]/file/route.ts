import { NextResponse } from 'next/server'
import { readFile } from 'fs/promises'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/rbac'
import { resolveResumeFilePath } from '@/lib/resumeStorage'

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
