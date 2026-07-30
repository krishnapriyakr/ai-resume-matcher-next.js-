// app/api/resumes/[id]/parse/route.ts

import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { parseResumeWithAI } from '@/lib/aiParser'

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    console.log('🔍 Starting resume parsing for ID:', params.id)

    //  Check authentication
    const session = await getServerSession()
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    //  Get user from database
    const user = await prisma.user.findUnique({
      where: { email: session.user.email! },
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    //  Get resume from database
    const resume = await prisma.resume.findFirst({
      where: {
        id: params.id,
        userId: user.id,
      },
    })

    if (!resume) {
      return NextResponse.json(
        { error: 'Resume not found' },
        { status: 404 }
      )
    }

    //  Check if already parsed
    if (resume.status === 'COMPLETED') {
      return NextResponse.json({
        message: 'Resume already parsed',
        data: resume,
      })
    }

    //  Update status to PROCESSING
    await prisma.resume.update({
      where: { id: params.id },
      data: { status: 'PROCESSING' },
    })

    //  Parse resume with AI
    console.log('🤖 Starting AI parsing...')
    const parsedData = await parseResumeWithAI(resume.fileUrl)
    console.log(' AI parsing completed')

    //  Update database with parsed data
    const updatedResume = await prisma.resume.update({
      where: { id: params.id },
      data: {
        status: 'COMPLETED',
        skills: parsedData.skills,
        experience: parsedData.experience,
        education: parsedData.education,
        parsedText: parsedData.rawText,
        parsedAt: new Date(),
        matchScore: 0, // Will be calculated later
      },
    })

    return NextResponse.json({
      message: 'Resume parsed successfully',
      data: {
        ...updatedResume,
        summary: parsedData.summary,
      },
    })
  } catch (error: any) {
    console.error('Parse error:', error)

    //  Update status to FAILED
    await prisma.resume.update({
      where: { id: params.id },
      data: { status: 'FAILED' },
    })

    return NextResponse.json(
      { error: error.message || 'Failed to parse resume' },
      { status: 500 }
    )
  }
}