// app/(dashboard)/dashboard/admin/page.tsx

import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { LogoutButton } from '@/app/components/LogoutButton'
import { Card, CardBody, CardHeader } from '@/app/components/ui/Card'

export default async function AdminDashboardPage() {
  const session = await getServerSession()
  
  // ✅ If not logged in, go to login
  if (!session?.user) {
    redirect('/login')
  }

  // ✅ Get user from database
  const user = await prisma.user.findUnique({
    where: { email: session.user.email! },
  })

  // ✅ If NOT ADMIN, go to regular dashboard (not admin)
  if (user?.role !== 'ADMIN') {
    redirect('/dashboard')
  }

  // ✅ Admin Dashboard - Only shown to admins
  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">
          Admin Dashboard
        </h1>
        <LogoutButton />
      </div>
      
      <p className="text-gray-600 mb-8">
        Welcome, <span className="font-semibold">{user?.name}</span>! 
        You have <span className="font-semibold text-blue-600">ADMIN</span> privileges.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardBody>
            <h3 className="text-lg font-semibold text-gray-800">Manage Users</h3>
            <p className="text-gray-600 text-sm mt-1">View and manage all users</p>
            <button className="mt-3 text-blue-600 hover:underline">Manage →</button>
          </CardBody>
        </Card>
        
        <Card>
          <CardBody>
            <h3 className="text-lg font-semibold text-gray-800">Manage Jobs</h3>
            <p className="text-gray-600 text-sm mt-1">Post and manage job listings</p>
            <button className="mt-3 text-blue-600 hover:underline">Manage →</button>
          </CardBody>
        </Card>
        
        <Card>
          <CardBody>
            <h3 className="text-lg font-semibold text-gray-800">Analytics</h3>
            <p className="text-gray-600 text-sm mt-1">View platform analytics</p>
            <button className="mt-3 text-blue-600 hover:underline">View →</button>
          </CardBody>
        </Card>
      </div>
    </div>
  )
}