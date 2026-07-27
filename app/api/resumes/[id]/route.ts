// app/api/resumes/[id]/route.ts

import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { unlink } from 'fs/promises'
import path from 'path'

//  GET - Get a single resume by ID
export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession()
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email! },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const resume = await prisma.resume.findFirst({
      where: {
        id: params.id,
        userId: user.id, //  Ensure user owns this resume
      },
    })

    if (!resume) {
      return NextResponse.json({ error: 'Resume not found' }, { status: 404 })
    }

    return NextResponse.json({ data: resume })
  } catch (error) {
    console.error('Get resume error:', error)
    return NextResponse.json({ error: 'Failed to fetch resume' }, { status: 500 })
  }
}

//  PUT - Update a resume (e.g., status, parsed data)
export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession()
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email! },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const body = await req.json()
    const { status, skills, experience, education, matchScore } = body

    const resume = await prisma.resume.findFirst({
      where: {
        id: params.id,
        userId: user.id,
      },
    })

    if (!resume) {
      return NextResponse.json({ error: 'Resume not found' }, { status: 404 })
    }

    const updatedResume = await prisma.resume.update({
      where: { id: params.id },
      data: {
        status: status || resume.status,
        skills: skills || resume.skills,
        experience: experience || resume.experience,
        education: education || resume.education,
        matchScore: matchScore || resume.matchScore,
        parsedAt: status === 'COMPLETED' ? new Date() : resume.parsedAt,
      },
    })

    return NextResponse.json({
      message: 'Resume updated successfully',
      data: updatedResume,
    })
  } catch (error) {
    console.error('Update resume error:', error)
    return NextResponse.json({ error: 'Failed to update resume' }, { status: 500 })
  }
}

//  DELETE - Delete a resume
export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession()
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email! },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const resume = await prisma.resume.findFirst({
      where: {
        id: params.id,
        userId: user.id,
      },
    })

    if (!resume) {
      return NextResponse.json({ error: 'Resume not found' }, { status: 404 })
    }

    // Delete the physical file
    try {
      const filePath = path.join(process.cwd(), 'public', resume.fileUrl)
      await unlink(filePath)
    } catch (fileError) {
      console.warn('File not found, skipping deletion:', fileError)
    }

    //  Delete from database
    await prisma.resume.delete({
      where: { id: params.id },
    })

    return NextResponse.json({
      message: 'Resume deleted successfully',
    })
  } catch (error) {
    console.error('Delete resume error:', error)
    return NextResponse.json({ error: 'Failed to delete resume' }, { status: 500 })
  }
}