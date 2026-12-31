import { NextResponse } from 'next/server'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/rbac'
import {
  buildPrivateFileUrl,
  buildStoredFileName,
  getPrivateUploadRoot,
  sanitizeOriginalFileName,
} from '@/lib/resumeStorage'

const ALLOWED_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
])
const ALLOWED_EXTENSIONS = new Set(['.pdf', '.doc', '.docx'])
const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB

export async function POST(req: Request) {
  try {
    // Only Candidates (USER) upload resumes to their personal vault
    const auth = await requireRole(['USER'])
    if (auth.error) return auth.error

    const formData = await req.formData()
    const file = formData.get('resume')

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
    }

    const safeOriginalName = sanitizeOriginalFileName(file.name)
    const ext = path.extname(safeOriginalName).toLowerCase()

    if (!ALLOWED_TYPES.has(file.type) || !ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        { error: 'Only PDF, DOC, and DOCX files are allowed' },
        { status: 400 }
      )
    }

    if (file.size === 0) {
      return NextResponse.json({ error: 'Uploaded file is empty' }, { status: 400 })
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: 'File size must be less than 10MB' },
        { status: 400 }
      )
    }

    const uploadDir = getPrivateUploadRoot()
    await mkdir(uploadDir, { recursive: true })

    const storedFileName = buildStoredFileName(safeOriginalName)
    const filePath = path.join(uploadDir, storedFileName)
    const buffer = Buffer.from(await file.arrayBuffer())
    await writeFile(filePath, buffer)

    const resume = await prisma.resume.create({
      data: {
        userId: auth.user.id,
        fileName: safeOriginalName,
        fileUrl: buildPrivateFileUrl(storedFileName),
        fileSize: file.size,
        fileType: file.type,
        status: 'PENDING',
      },
    })

    return NextResponse.json(
      {
        message: 'Resume uploaded successfully',
        data: resume,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json(
      { error: 'Failed to upload resume' },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    const auth = await requireRole(['USER', 'HR', 'ADMIN'])
    if (auth.error) return auth.error

    const isPrivileged = auth.user.role === 'ADMIN' || auth.user.role === 'HR'

    const resumes = await prisma.resume.findMany({
      where: isPrivileged ? undefined : { userId: auth.user.id },
      orderBy: { createdAt: 'desc' },
      include: isPrivileged
        ? { user: { select: { id: true, name: true, email: true } } }
        : undefined,
    })

    return NextResponse.json({ data: resumes })
  } catch (error) {
    console.error('Get resumes error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch resumes' },
      { status: 500 }
    )
  }
}
