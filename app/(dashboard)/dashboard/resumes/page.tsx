'use client'

import { useEffect, useState, useMemo } from 'react'
import Link from 'next/link'
import {
  Briefcase,
  ExternalLink,
  FileText,
  GraduationCap,
  RefreshCw,
  Sparkles,
  Trash2,
  UploadCloud,
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import { resumeApi, type Resume, type ResumeStatus } from '@/lib/api/resumeApi'
import { formatDate, formatFileSize } from '@/lib/utils'
import { Button } from '@/app/components/ui/Button'
import { StatusBadge } from '@/app/components/ui/StatusBadge'

type FilterTab = 'ALL' | ResumeStatus

const FILTERS: { key: FilterTab; label: string }[] = [
  { key: 'ALL', label: 'All' },
  { key: 'COMPLETED', label: 'Parsed' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'FAILED', label: 'Failed' },
]

export default function MyResumesPage() {
  const [resumes, setResumes] = useState<Resume[]>([])
  const [loading, setLoading] = useState(true)
  const [parsingId, setParsingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [filter, setFilter] = useState<FilterTab>('ALL')

  const loadResumes = async () => {
    try {
      setLoading(true)
      const response = await resumeApi.getAll()
      setResumes(response.data)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Failed to load resumes'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    resumeApi
      .getAll()
      .then((response) => {
        if (active) setResumes(response.data)
      })
      .catch((error) => {
        if (active) {
          toast.error(
            error instanceof Error ? error.message : 'Failed to load resumes'
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const filteredResumes = useMemo(() => {
    if (filter === 'ALL') return resumes
    return resumes.filter((r) => r.status === filter)
  }, [resumes, filter])

  const handleParse = async (id: string) => {
    setParsingId(id)
    const toastId = toast.loading('Parsing resume with AI...')
    try {
      const response = await resumeApi.parse(id)
      toast.success(response.message || 'Resume parsed successfully', {
        id: toastId,
      })
      setResumes((prev) =>
        prev.map((item) => (item.id === id ? response.data : item))
      )
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Failed to parse resume',
        { id: toastId }
      )
      await loadResumes()
    } finally {
      setParsingId(null)
    }
  }

  const handleDelete = async (resume: Resume) => {
    const confirmed = window.confirm(
      `Remove "${resume.fileName}" from your vault? This cannot be undone.`
    )
    if (!confirmed) return

    setDeletingId(resume.id)
    const toastId = toast.loading('Removing resume...')
    try {
      await resumeApi.delete(resume.id)
      setResumes((prev) => prev.filter((item) => item.id !== resume.id))
      toast.success('Resume deleted', { id: toastId })
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Failed to delete resume',
        { id: toastId }
      )
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-rule pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-accent">
            Private Vault
          </p>
          <h1 className="mt-2 font-serif text-[clamp(2rem,4vw,2.75rem)] leading-[1.05] text-ink">
            My Resumes
          </h1>
          <p className="mt-1.5 text-[14.5px] text-ink-muted">
            Inspect extracted skills, run or retry AI parsing, and manage files.
          </p>
        </div>

        <Link
          href="/dashboard/upload-resume"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-ink px-4 py-2.5 text-[13.5px] font-medium text-paper transition-colors hover:bg-accent"
        >
          <UploadCloud className="h-4 w-4" />
          Upload resume
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-rule bg-paper-elevated p-1">
          {FILTERS.map((tab) => {
            const count =
              tab.key === 'ALL'
                ? resumes.length
                : resumes.filter((r) => r.status === tab.key).length
            const active = filter === tab.key
            return (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key)}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[12.5px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-ink text-paper'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {tab.label}
                <span
                  className={`font-mono text-[10.5px] ${
                    active ? 'text-paper/70' : 'text-ink-faint'
                  }`}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={loadResumes}
          disabled={loading}
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-32 animate-pulse rounded-xl border border-rule bg-paper-elevated"
            />
          ))}
        </div>
      ) : filteredResumes.length === 0 ? (
        <div className="rounded-xl border border-rule bg-paper-elevated px-6 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-rule bg-paper-muted text-ink-faint">
            <FileText className="h-5 w-5" />
          </div>
          <p className="mt-4 font-serif text-[26px] text-ink">
            {resumes.length === 0
              ? 'No resumes uploaded yet'
              : 'No resumes match this filter'}
          </p>
          <p className="mx-auto mt-1.5 max-w-sm text-[13.5px] text-ink-muted">
            {resumes.length === 0
              ? 'Upload your first resume to start building a structured talent profile.'
              : 'Switch back to All to see every document in your vault.'}
          </p>
          {resumes.length === 0 && (
            <Link
              href="/dashboard/upload-resume"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-[13.5px] font-medium text-paper hover:bg-accent-hover"
            >
              <UploadCloud className="h-4 w-4" />
              Upload your first resume
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredResumes.map((resume) => {
            const canParse =
              resume.status === 'PENDING' || resume.status === 'FAILED'
            const isParsing = parsingId === resume.id
            const isDeleting = deletingId === resume.id

            return (
              <article
                key={resume.id}
                className="overflow-hidden rounded-xl border border-rule bg-paper-elevated transition-colors hover:border-rule-strong"
              >
                <div className="flex flex-col gap-4 p-6 lg:flex-row lg:items-start lg:justify-between">
                  <div className="flex min-w-0 items-start gap-4">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-rule bg-paper text-accent">
                      <FileText className="h-5 w-5" />
                    </span>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="truncate text-[16px] font-semibold text-ink">
                          {resume.fileName}
                        </h3>
                        <StatusBadge status={resume.status} />
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-ink-faint">
                        <span>{formatFileSize(resume.fileSize)}</span>
                        <span>·</span>
                        <span>Uploaded {formatDate(resume.createdAt)}</span>
                        {resume.parsedAt && (
                          <>
                            <span>·</span>
                            <span>Parsed {formatDate(resume.parsedAt)}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <a
                      href={resumeApi.getFileUrl(resume.id)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rule-strong bg-paper px-3 py-1.5 text-[12.5px] font-medium text-ink transition-colors hover:bg-paper-muted"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      View file
                    </a>

                    {canParse && (
                      <Button
                        size="sm"
                        onClick={() => handleParse(resume.id)}
                        isLoading={isParsing}
                        disabled={isDeleting}
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        {isParsing
                          ? 'Parsing...'
                          : resume.status === 'FAILED'
                          ? 'Retry parse'
                          : 'Parse with AI'}
                      </Button>
                    )}

                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleDelete(resume)}
                      isLoading={isDeleting}
                      disabled={isParsing}
                      aria-label={`Delete ${resume.fileName}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </Button>
                  </div>
                </div>

                {/* Parsed Intelligence Section */}
                {resume.status === 'COMPLETED' && (
                  <div className="border-t border-rule bg-paper/55 px-6 py-4 space-y-3.5">
                    {resume.summary && (
                      <p className="text-[13.5px] leading-relaxed text-ink-muted">
                        {resume.summary}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-x-8 gap-y-2 text-[13px]">
                      {resume.experience && (
                        <div className="flex items-center gap-2 text-ink">
                          <Briefcase className="h-4 w-4 text-accent" />
                          <span className="text-ink-faint">Experience:</span>
                          <span className="font-medium">{resume.experience}</span>
                        </div>
                      )}
                      {resume.education && (
                        <div className="flex items-center gap-2 text-ink">
                          <GraduationCap className="h-4 w-4 text-accent" />
                          <span className="text-ink-faint">Education:</span>
                          <span className="font-medium">{resume.education}</span>
                        </div>
                      )}
                    </div>

                    {resume.skills.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {resume.skills.map((skill) => (
                          <span
                            key={skill}
                            className="rounded-md border border-accent-line bg-accent-soft px-2.5 py-0.5 font-mono text-[11px] font-medium text-accent"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {resume.status === 'FAILED' && (
                  <div className="border-t border-crimson-ink/15 bg-crimson-soft/60 px-6 py-3 text-[12.5px] text-crimson-ink">
                    Parsing failed. Make sure the file is a text-based PDF and
                    that <code className="font-mono">OPENAI_API_KEY</code> is
                    configured in your environment.
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
