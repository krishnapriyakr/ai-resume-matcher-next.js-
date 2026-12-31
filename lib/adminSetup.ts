import bcrypt from 'bcryptjs'
import prisma from './prisma'

export async function setupAdmin() {
  try {
    if (!process.env.DATABASE_URL) {
      console.log('DATABASE_URL not set. Skipping admin setup.')
      return
    }

    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase()
    const adminPassword = process.env.ADMIN_PASSWORD
    const adminName = process.env.ADMIN_NAME?.trim() || 'System Admin'

    if (!adminEmail || !adminPassword) {
      console.log('ADMIN_EMAIL or ADMIN_PASSWORD not set. Skipping admin setup.')
      return
    }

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
          emailVerified: new Date(),
        },
      })

      console.log(`Admin created: ${adminEmail}`)
    } else if (existingAdmin.role !== 'ADMIN') {
      await prisma.user.update({
        where: { id: existingAdmin.id },
        data: { role: 'ADMIN' },
      })
      console.log(`Existing user promoted to ADMIN: ${adminEmail}`)
    }
  } catch (error) {
    console.error('Admin setup error:', error)
  }
}
