'use client'

import { useState, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  ShieldCheck,
  Sparkles,
  Trash2,
  UploadCloud,
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import { resumeApi, type Resume } from '@/lib/api/resumeApi'
import { formatFileSize } from '@/lib/utils'
import { Button } from '@/app/components/ui/Button'

const ALLOWED_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]
const MAX_SIZE = 10 * 1024 * 1024

export default function UploadResumePage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [isParsing, setIsParsing] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [uploadedResume, setUploadedResume] = useState<Resume | null>(null)
  const [dragActive, setDragActive] = useState(false)

  const validateAndSetFile = useCallback((file: File) => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error('Only PDF, DOC, and DOCX files are supported')
      return
    }
    if (file.size > MAX_SIZE) {
      toast.error('File size must be under 10 MB')
      return
    }
    setSelectedFile(file)
    setUploadedResume(null)
  }, [])

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setDragActive(false)
      const file = e.dataTransfer.files?.[0]
      if (file) validateAndSetFile(file)
    },
    [validateAndSetFile]
  )

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) validateAndSetFile(file)
  }

  const clearSelection = () => {
    setSelectedFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleUpload = async () => {
    if (!selectedFile) return

    setIsUploading(true)
    const toastId = toast.loading('Uploading resume to private vault...')
    try {
      const response = await resumeApi.upload(selectedFile)
      toast.success(response.message || 'Resume uploaded', { id: toastId })
      setUploadedResume(response.data)
      clearSelection()
      router.refresh()
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Upload failed',
        { id: toastId }
      )
    } finally {
      setIsUploading(false)
    }
  }

  const handleParseUploaded = async () => {
    if (!uploadedResume) return
    setIsParsing(true)
    const toastId = toast.loading('Extracting skills & summary with AI...')
    try {
      await resumeApi.parse(uploadedResume.id)
      toast.success('Resume parsed successfully', { id: toastId })
      router.push('/dashboard/resumes')
      router.refresh()
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'AI parsing failed',
        { id: toastId }
      )
    } finally {
      setIsParsing(false)
    }
  }

  const isPdf = selectedFile?.type === 'application/pdf'

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="border-b border-rule pb-6">
        <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-accent">
          Document Ingestion
        </p>
        <h1 className="mt-2 font-serif text-[clamp(2rem,4vw,2.75rem)] leading-[1.05] text-ink">
          Upload a resume
        </h1>
        <p className="mt-1.5 text-[14.5px] text-ink-muted">
          Documents are stored in a private vault and prepared for structured AI parsing.
        </p>
      </div>

      {/* Dropzone */}
      <div
        className={`relative rounded-2xl border-2 border-dashed p-10 text-center transition-all sm:p-14 ${
          dragActive
            ? 'border-accent bg-accent-soft/60 scale-[1.008]'
            : 'border-rule-strong bg-paper-elevated hover:border-ink/40'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          id="file-upload"
          className="hidden"
          accept=".pdf,.doc,.docx"
          onChange={handleFileChange}
        />

        {selectedFile ? (
          <div className="mx-auto max-w-md space-y-5">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl border border-accent-line bg-accent-soft text-accent">
              <FileText className="h-6 w-6" />
            </div>

            <div>
              <p className="break-words text-[16px] font-semibold text-ink">
                {selectedFile.name}
              </p>
              <div className="mt-2 flex items-center justify-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-faint">
                <span>{isPdf ? 'PDF' : 'DOC/DOCX'}</span>
                <span>·</span>
                <span>{formatFileSize(selectedFile.size)}</span>
              </div>
              {!isPdf && (
                <p className="mt-3 rounded-lg border border-amber-ink/20 bg-amber-soft px-3 py-2 text-[12px] text-amber-ink">
                  Note: Automatic AI text extraction currently supports PDF files best.
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Button variant="secondary" onClick={clearSelection} disabled={isUploading}>
                <Trash2 className="h-4 w-4" />
                Remove
              </Button>
              <Button onClick={handleUpload} isLoading={isUploading}>
                <UploadCloud className="h-4 w-4" />
                {isUploading ? 'Uploading...' : 'Upload to vault'}
              </Button>
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-sm space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl border border-rule bg-paper-muted text-accent">
              <UploadCloud className="h-6 w-6" />
            </div>
            <div>
              <p className="font-serif text-[25px] leading-snug text-ink">
                Drop your resume here
              </p>
              <p className="mt-1 text-[13.5px] text-ink-muted">
                PDF, DOC, or DOCX · Maximum file size 10 MB
              </p>
            </div>
            <div className="pt-2">
              <label
                htmlFor="file-upload"
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-rule-strong bg-paper px-5 py-2.5 text-[13.5px] font-medium text-ink transition-colors hover:border-ink/40 hover:bg-paper-muted"
              >
                Browse computer
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Post-upload action card */}
      {uploadedResume && (
        <div className="animate-rise rounded-xl border border-accent-line bg-accent-soft/70 p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
              <div>
                <p className="text-[14.5px] font-semibold text-ink">
                  Uploaded: {uploadedResume.fileName}
                </p>
                <p className="mt-0.5 text-[13px] text-ink-muted">
                  Stored securely. Parse now with AI or review it in your resume vault.
                </p>
              </div>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2.5">
              <Link
                href="/dashboard/resumes"
                className="inline-flex items-center gap-1.5 rounded-lg border border-rule-strong bg-paper-elevated px-3.5 py-2 text-[13px] font-medium text-ink hover:bg-paper"
              >
                View vault
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Button size="sm" onClick={handleParseUploaded} isLoading={isParsing}>
                <Sparkles className="h-3.5 w-3.5" />
                Parse with AI
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Guidelines strip */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex items-start gap-3 rounded-xl border border-rule bg-paper-elevated p-4">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <div>
            <p className="text-[13px] font-semibold text-ink">Private storage</p>
            <p className="mt-0.5 text-[12.5px] leading-relaxed text-ink-muted">
              Files are saved outside the public directory and only accessible to
              you, HR reviewers, and admins.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3 rounded-xl border border-rule bg-paper-elevated p-4">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <div>
            <p className="text-[13px] font-semibold text-ink">Best parse quality</p>
            <p className="mt-0.5 text-[12.5px] leading-relaxed text-ink-muted">
              Use text-based PDFs (not scanned images) for accurate skill,
              education, and seniority extraction.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
