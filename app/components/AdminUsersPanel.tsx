'use client'

import { useState } from 'react'
import { Plus, UserPlus, X } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { formatDate, getInitials } from '@/lib/utils'
import { Button } from '@/app/components/ui/Button'
import { Input } from '@/app/components/ui/Input'

export interface AdminUserRow {
  id: string
  name: string | null
  email: string
  role: string
  createdAt: string
  _count: {
    resumes: number
  }
}

const ROLE_STYLES: Record<string, string> = {
  ADMIN: 'bg-ink text-paper border-ink',
  HR: 'bg-accent-soft text-accent border-accent-line',
  USER: 'bg-paper-muted text-ink-muted border-rule-strong',
}

export function AdminUsersPanel({
  initialUsers,
}: {
  initialUsers: AdminUserRow[]
}) {
  const [users, setUsers] = useState<AdminUserRow[]>(initialUsers)
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '' })

  const handleCreateHR = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim() || !form.email.trim() || !form.password) {
      toast.error('Please complete all fields')
      return
    }
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters')
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          password: form.password,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create HR account')
      }

      setUsers((prev) => [data.user, ...prev])
      setForm({ name: '', email: '', password: '' })
      setShowForm(false)
      toast.success('HR account provisioned')
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Something went wrong'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="overflow-hidden rounded-xl border border-rule bg-paper-elevated">
      <div className="flex flex-col justify-between gap-4 border-b border-rule px-6 py-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-[15px] font-semibold text-ink">User Directory</h2>
          <p className="text-[12.5px] text-ink-muted">
            All registered accounts across Admin, HR, and Candidate roles.
          </p>
        </div>

        <Button
          size="sm"
          variant={showForm ? 'secondary' : 'primary'}
          onClick={() => setShowForm((v) => !v)}
        >
          {showForm ? (
            <>
              <X className="h-3.5 w-3.5" />
              Cancel
            </>
          ) : (
            <>
              <Plus className="h-3.5 w-3.5" />
              Provision HR account
            </>
          )}
        </Button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreateHR}
          className="border-b border-rule bg-paper/70 px-6 py-5"
        >
          <div className="mb-4 flex items-center gap-2">
            <UserPlus className="h-4 w-4 text-accent" />
            <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-accent">
              New HR Account
            </span>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <Input
              label="Full name"
              name="hr-name"
              placeholder="Priya Menon"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            />
            <Input
              label="Work email"
              type="email"
              name="hr-email"
              placeholder="priya@company.com"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            />
            <Input
              label="Temporary password"
              type="password"
              name="hr-password"
              placeholder="Min. 6 characters"
              value={form.password}
              onChange={(e) =>
                setForm((p) => ({ ...p, password: e.target.value }))
              }
            />
          </div>
          <div className="mt-4 flex justify-end">
            <Button type="submit" size="sm" isLoading={submitting}>
              Create HR account
            </Button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left text-[13.5px]">
          <thead className="border-b border-rule bg-paper/60 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">
            <tr>
              <th className="px-6 py-3 font-medium">Member</th>
              <th className="px-4 py-3 font-medium">Role</th>
              <th className="px-4 py-3 font-medium">Resumes</th>
              <th className="px-6 py-3 text-right font-medium">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-rule">
            {users.map((member) => (
              <tr
                key={member.id}
                className="transition-colors hover:bg-paper/50"
              >
                <td className="px-6 py-3.5">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-rule bg-paper-muted font-mono text-[10.5px] font-semibold text-ink">
                      {getInitials(member.name || member.email)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-ink">
                        {member.name || 'Unnamed'}
                      </p>
                      <p className="truncate font-mono text-[11px] text-ink-faint">
                        {member.email}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <span
                    className={`inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.08em] ${
                      ROLE_STYLES[member.role] || ROLE_STYLES.USER
                    }`}
                  >
                    {member.role}
                  </span>
                </td>
                <td className="px-4 py-3.5 font-mono text-[12px] text-ink-muted">
                  {member._count.resumes}
                </td>
                <td className="px-6 py-3.5 text-right font-mono text-[12px] text-ink-faint">
                  {formatDate(member.createdAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
