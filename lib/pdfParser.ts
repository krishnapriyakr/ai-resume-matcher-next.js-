// lib/pdfParser.ts

import fs from 'fs'
import path from 'path'

//  Dynamic import for pdf-parse
export async function extractTextFromPDF(filePath: string): Promise<string> {
  try {
    const dataBuffer = fs.readFileSync(filePath)
    
    //  Dynamic import to avoid ESM issues
    const pdfParse = await import('pdf-parse')
    const pdfData = await pdfParse.default(dataBuffer)
    
    return pdfData.text
  } catch (error) {
    console.error('PDF parsing error:', error)
    throw new Error('Failed to extract text from PDF')
  }
}

export async function extractTextFromFile(fileUrl: string): Promise<string> {
  const filePath = path.join(process.cwd(), 'public', fileUrl)
  
  if (fileUrl.endsWith('.pdf')) {
    return await extractTextFromPDF(filePath)
  }
  
  throw new Error('Unsupported file format')
}