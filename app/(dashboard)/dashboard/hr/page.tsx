// app/(dashboard)/dashboard/hr/page.tsx

import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { LogoutButton } from '@/app/components/LogoutButton'

export default async function HRDashboardPage() {
  const session = await getServerSession()
  
  if (!session?.user) {
    redirect('/login')
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email! },
  })

  // ✅ If NOT HR or ADMIN, redirect to dashboard
  if (user?.role !== 'HR' && user?.role !== 'ADMIN') {
    redirect('/dashboard')
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">HR Dashboard</h1>
        <LogoutButton />
      </div>
      
      <p className="text-gray-600 mb-8">
        Welcome, {user?.name}! You have <span className="font-semibold text-blue-600">HR</span> privileges.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800">Post Jobs</h3>
          <p className="text-gray-600 text-sm mt-1">Create new job listings</p>
          <button className="mt-3 text-blue-600 hover:underline">Post Job →</button>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800">Review Candidates</h3>
          <p className="text-gray-600 text-sm mt-1">Review job applications</p>
          <button className="mt-3 text-blue-600 hover:underline">Review →</button>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800">Interviews</h3>
          <p className="text-gray-600 text-sm mt-1">Schedule and manage interviews</p>
          <button className="mt-3 text-blue-600 hover:underline">Manage →</button>
        </div>
      </div>
    </div>
  )
}