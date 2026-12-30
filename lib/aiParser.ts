import { getOpenAIClient, RESUME_PARSE_PROMPT } from './openai'
import { extractTextFromFile } from './pdfParser'

export interface ParsedResume {
  skills: string[]
  experience: string
  education: string
  summary: string
  rawText: string
}

export async function parseResumeWithAI(fileUrl: string): Promise<ParsedResume> {
  const text = await extractTextFromFile(fileUrl)

  if (!text || text.length < 50) {
    throw new Error(
      'Could not extract enough readable text from this resume. Make sure it is not a scanned image PDF.'
    )
  }

  const openai = getOpenAIClient()
  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini'

  const response = await openai.chat.completions.create({
    model,
    messages: [
      {
        role: 'system',
        content:
          'You are a precision resume parsing assistant. Always respond with valid JSON matching the requested schema.',
      },
      {
        role: 'user',
        content: `${RESUME_PARSE_PROMPT}\n\n${text}`,
      },
    ],
    temperature: 0.1,
    response_format: { type: 'json_object' },
  })

  const content = response.choices[0]?.message?.content
  if (!content) {
    throw new Error('OpenAI returned an empty response')
  }

  const parsedData = JSON.parse(content) as Partial<{
    skills: unknown
    experience: unknown
    education: unknown
    summary: unknown
  }>

  const skills = Array.isArray(parsedData.skills)
    ? parsedData.skills
        .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
        .map((s) => s.trim())
    : []

  return {
    skills,
    experience:
      typeof parsedData.experience === 'string' && parsedData.experience.trim()
        ? parsedData.experience.trim()
        : 'Not specified',
    education:
      typeof parsedData.education === 'string' && parsedData.education.trim()
        ? parsedData.education.trim()
        : 'Not specified',
    summary:
      typeof parsedData.summary === 'string' && parsedData.summary.trim()
        ? parsedData.summary.trim()
        : 'No summary available',
    rawText: text,
  }
}
