// app/(dashboard)/dashboard/page.tsx

import Link from 'next/link'
import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { Card, CardBody } from '@/app/components/ui/Card'
import { LogoutButton } from '@/app/components/LogoutButton'

export default async function DashboardPage() {
  const session = await getServerSession()
  
  if (!session?.user) {
    redirect('/login')
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email! },
  })

  // Redirect based on role
  if (user?.role === 'ADMIN') {
    redirect('/dashboard/admin')
  }

  if (user?.role === 'HR') {
    redirect('/dashboard/hr')
  }

  //  Get resume count
  const resumeCount = await prisma.resume.count({
    where: { userId: user?.id },
  })

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome, {user?.name || 'User'}!
          </h1>
          <p className="text-gray-500 mt-1">
            You have uploaded {resumeCount} resume(s)
          </p>
        </div>
        <LogoutButton />
      </div>
      
      <p className="text-gray-600 mb-8">
        You are logged in as: <span className="font-semibold text-blue-600">{user?.role}</span>
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/*  Upload Resume Card */}
        <Link href="/dashboard/upload-resume">
          <Card className="hover:shadow-lg transition cursor-pointer">
            <CardBody>
              <div className="text-3xl mb-2">📤</div>
              <h2 className="text-lg font-semibold text-gray-800">Upload Resume</h2>
              <p className="text-gray-600 text-sm mt-1">Upload your resume for AI matching</p>
              <div className="mt-3 text-blue-600 font-medium">Upload now →</div>
            </CardBody>
          </Card>
        </Link>
         <Link href="/dashboard/resumes">
          <Card className="hover:shadow-lg transition cursor-pointer">
            <CardBody>
              <div className="text-3xl mb-2">📄</div>
              <h2 className="text-lg font-semibold text-gray-800">My Resumes</h2>
              <p className="text-gray-600 text-sm mt-1">View and manage your resumes</p>
              <div className="mt-3 text-blue-600 font-medium">View all →</div>
            </CardBody>
          </Card>
        </Link>

        <Card>
          <CardBody>
            <div className="text-3xl mb-2">💼</div>
            <h2 className="text-lg font-semibold text-gray-800">View Jobs</h2>
            <p className="text-gray-600 text-sm mt-1">Browse available positions</p>
            <button className="mt-3 text-blue-600 hover:underline font-medium">View jobs →</button>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <div className="text-3xl mb-2">📋</div>
            <h2 className="text-lg font-semibold text-gray-800">My Applications</h2>
            <p className="text-gray-600 text-sm mt-1">Track your job applications</p>
            <button className="mt-3 text-blue-600 hover:underline font-medium">View applications →</button>
          </CardBody>
        </Card>
      </div>
    </div>
  )
}