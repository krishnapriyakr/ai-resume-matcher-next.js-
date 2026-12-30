import path from 'path'
import { randomUUID } from 'crypto'

const PRIVATE_UPLOAD_ROOT = path.resolve(process.cwd(), 'storage', 'resumes')
const LEGACY_PUBLIC_ROOT = path.resolve(process.cwd(), 'public')

export function getPrivateUploadRoot() {
  return PRIVATE_UPLOAD_ROOT
}

export function sanitizeOriginalFileName(rawName: string): string {
  const base = path.basename(rawName || 'resume.pdf')
  const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, '_').replace(/_+/g, '_')
  return cleaned.slice(0, 120) || 'resume.pdf'
}

export function buildStoredFileName(originalName: string): string {
  const ext = path.extname(originalName).toLowerCase()
  const safeExt = ['.pdf', '.doc', '.docx'].includes(ext) ? ext : '.pdf'
  return `${Date.now()}-${randomUUID()}${safeExt}`
}

export function buildPrivateFileUrl(storedFileName: string): string {
  return `private://resumes/${storedFileName}`
}

function isInsideDir(targetPath: string, rootDir: string): boolean {
  const normalizedTarget = path.resolve(targetPath)
  const normalizedRoot = path.resolve(rootDir)
  return (
    normalizedTarget === normalizedRoot ||
    normalizedTarget.startsWith(normalizedRoot + path.sep)
  )
}

/**
 * Safely resolves a Resume.fileUrl to an absolute disk path.
 * Supports both new private storage (`private://resumes/<file>`)
 * and legacy public uploads (`/uploads/resumes/<file>`).
 */
export function resolveResumeFilePath(fileUrl: string): string {
  if (fileUrl.startsWith('private://resumes/')) {
    const fileName = fileUrl.slice('private://resumes/'.length)
    const resolved = path.resolve(PRIVATE_UPLOAD_ROOT, fileName)
    if (!isInsideDir(resolved, PRIVATE_UPLOAD_ROOT)) {
      throw new Error('Invalid file path')
    }
    return resolved
  }

  const relative = fileUrl.replace(/^[/\\]+/, '')
  const resolved = path.resolve(LEGACY_PUBLIC_ROOT, relative)
  const legacyUploadsDir = path.resolve(LEGACY_PUBLIC_ROOT, 'uploads', 'resumes')
  if (!isInsideDir(resolved, legacyUploadsDir)) {
    throw new Error('Invalid file path')
  }
  return resolved
}
