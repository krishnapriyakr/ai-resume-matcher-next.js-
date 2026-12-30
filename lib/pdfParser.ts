import { readFile } from 'fs/promises'
import path from 'path'
import { resolveResumeFilePath } from './resumeStorage'

export async function extractTextFromPDF(filePath: string): Promise<string> {
  const dataBuffer = await readFile(filePath)
  const { PDFParse } = await import('pdf-parse')
  const parser = new PDFParse({ data: new Uint8Array(dataBuffer) })

  try {
    const result = await parser.getText()
    return result.text?.trim() || ''
  } catch (error) {
    console.error('PDF parsing error:', error)
    throw new Error('Failed to extract text from PDF')
  } finally {
    await parser.destroy().catch(() => undefined)
  }
}

export async function extractTextFromFile(fileUrl: string): Promise<string> {
  const filePath = resolveResumeFilePath(fileUrl)
  const ext = path.extname(filePath).toLowerCase()

  if (ext === '.pdf') {
    return extractTextFromPDF(filePath)
  }

  throw new Error(
    `Automatic text extraction currently supports PDF files only (received ${ext || 'unknown format'}).`
  )
}
