// lib/aiParser.ts

import openai, { RESUME_PARSE_PROMPT } from './openai'
import { extractTextFromFile } from './pdfParser'

interface ParsedResume {
  skills: string[]
  experience: string
  education: string
  summary: string
  rawText: string
}

export async function parseResumeWithAI(fileUrl: string): Promise<ParsedResume> {
  try {
    //  Step 1: Extract text from file
    console.log('📄 Extracting text from resume...')
    const text = await extractTextFromFile(fileUrl)
    
    if (!text || text.length < 50) {
      throw new Error('Could not extract enough text from resume')
    }

    console.log(' Text extracted:', text.substring(0, 200) + '...')

    //  Step 2: Send to OpenAI for parsing
    console.log('🤖 Sending to OpenAI for parsing...')
    
    const response = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        {
          role: 'system',
          content: 'You are a resume parsing expert. Extract information from resumes and return JSON.',
        },
        {
          role: 'user',
          content: `${RESUME_PARSE_PROMPT}\n\n${text}`,
        },
      ],
      temperature: 0.1,
      response_format: { type: 'json_object' },
    })

    //  Step 3: Parse response
    const content = response.choices[0]?.message?.content
    
    if (!content) {
      throw new Error('No response from OpenAI')
    }

    console.log(' OpenAI response received')
    
    const parsedData = JSON.parse(content)

    return {
      skills: parsedData.skills || [],
      experience: parsedData.experience || '0 years',
      education: parsedData.education || 'Not specified',
      summary: parsedData.summary || 'No summary available',
      rawText: text,
    }
  } catch (error) {
    console.error('AI parsing error:', error)
    throw new Error('Failed to parse resume with AI')
  }
}