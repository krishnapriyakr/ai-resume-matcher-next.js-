// lib/adminSetup.ts

import prisma from './prisma'
import bcrypt from 'bcryptjs'

export async function setupAdmin() {
  try {
    // ✅ Check if DATABASE_URL is set
    if (!process.env.DATABASE_URL) {
      console.log('⚠️ DATABASE_URL not set. Skipping admin setup.')
      return
    }

    const adminEmail = process.env.ADMIN_EMAIL || 'admin@company.com'
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123'
    const adminName = process.env.ADMIN_NAME || 'System Admin'

    // ✅ Check if admin already exists
    const existingAdmin = await prisma.user.findUnique({
      where: { email: adminEmail },
    })

    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash(adminPassword, 10)

      await prisma.user.create({
        data: {
          name: adminName,
          email: adminEmail,
          password: hashedPassword,
          role: 'ADMIN',
        },
      })

      console.log(`✅ Admin created: ${adminEmail}`)
    } else {
      console.log(`✅ Admin already exists: ${adminEmail}`)
    }
  } catch (error) {
    console.error('⚠️ Admin setup error:', error)
  }
}