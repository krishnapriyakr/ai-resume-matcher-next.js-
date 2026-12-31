import type { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import GoogleProvider from 'next-auth/providers/google'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'

const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim()
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim()

const providers: NextAuthOptions['providers'] = [
  CredentialsProvider({
    name: 'Credentials',
    credentials: {
      email: { label: 'Email', type: 'email' },
      password: { label: 'Password', type: 'password' },
    },
    async authorize(credentials) {
      const email = credentials?.email?.trim().toLowerCase()
      const password = credentials?.password

      if (!email || !password) {
        return null
      }

      const user = await prisma.user.findUnique({
        where: { email },
      })

      if (!user || !user.password) {
        return null
      }

      const isValid = await bcrypt.compare(password, user.password)
      if (!isValid) {
        return null
      }

      return {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        image: user.image,
      }
    },
  }),
]

if (googleClientId && googleClientSecret) {
  providers.push(
    GoogleProvider({
      clientId: googleClientId,
      clientSecret: googleClientSecret,
      authorization: {
        params: {
          prompt: 'select_account',
        },
      },
    })
  )
}

export const authOptions: NextAuthOptions = {
  providers,
  session: {
    strategy: 'jwt',
  },
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider !== 'google') {
        return true
      }

      const email = user.email?.trim().toLowerCase()
      if (!email) {
        return false
      }

      // Require verified Google email to prevent account takeover of existing HR/ADMIN accounts
      const googleProfile = profile as { email_verified?: boolean } | undefined
      if (googleProfile?.email_verified === false) {
        return false
      }

      const existingUser = await prisma.user.findUnique({
        where: { email },
      })

      if (!existingUser) {
        // Self-service Google sign-in ALWAYS creates a Candidate (USER) account.
        // HR accounts are provisioned ONLY by ADMIN; ADMIN is seeded via prisma/seed.ts.
        await prisma.user.create({
          data: {
            email,
            name: user.name?.trim() || email.split('@')[0],
            image: user.image || null,
            password: null,
            role: 'USER',
            emailVerified: new Date(),
          },
        })
      } else {
        // Preserve the existing DB role (USER, HR, or ADMIN). Only fill missing profile metadata.
        const updates: {
          name?: string
          image?: string
          emailVerified?: Date
        } = {}
        if (!existingUser.name && user.name) updates.name = user.name.trim()
        if (!existingUser.image && user.image) updates.image = user.image
        if (!existingUser.emailVerified) updates.emailVerified = new Date()

        if (Object.keys(updates).length > 0) {
          await prisma.user.update({
            where: { id: existingUser.id },
            data: updates,
          })
        }
      }

      return true
    },

    async jwt({ token, user, account }) {
      const email = (user?.email ?? token.email)?.trim().toLowerCase()

      // Resolve authoritative DB id and role on sign-in (works for both Credentials and Google OAuth)
      if ((user || account) && email) {
        const dbUser = await prisma.user.findUnique({
          where: { email },
          select: { id: true, role: true, name: true, email: true, image: true },
        })
        if (dbUser) {
          token.id = dbUser.id
          token.role = dbUser.role
          token.name = dbUser.name
          token.email = dbUser.email
          token.picture = dbUser.image
          return token
        }
      }

      if (user) {
        token.id = user.id
        token.role = user.role
      }

      return token
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id
        session.user.role = token.role
      }
      return session
    },
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  secret: process.env.NEXTAUTH_SECRET,
}
