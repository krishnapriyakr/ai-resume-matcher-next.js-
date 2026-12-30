import OpenAI from 'openai'

let client: OpenAI | null = null

export function getOpenAIClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) {
    throw new Error(
      'OPENAI_API_KEY is not configured. Add it to your .env.local file to enable AI parsing.'
    )
  }
  if (!client) {
    client = new OpenAI({ apiKey })
  }
  return client
}

export const RESUME_PARSE_PROMPT = `
You are an expert resume parser. Extract the following information from the resume text:

1. **Skills**: List ALL technical skills, tools, frameworks, programming languages, and relevant soft skills mentioned. Return concise deduplicated strings.
2. **Total Experience**: Estimate total years of professional experience (e.g., "3 years" or "Entry level").
3. **Education**: Extract degrees, institutions, and years as a concise readable string.
4. **Summary**: Write a crisp 2-3 sentence professional summary highlighting core strengths.

Return ONLY valid JSON in this exact format:
{
  "skills": ["skill1", "skill2", "skill3"],
  "experience": "X years",
  "education": "Degree in X from Y University (Year)",
  "summary": "Professional summary here"
}

Resume Text:
`
