// lib/openai.ts

import OpenAI from 'openai'

//  Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export default openai

//  System prompt for resume parsing
export const RESUME_PARSE_PROMPT = `
You are an expert resume parser. Extract the following information from the resume text:

1. **Skills**: List ALL technical skills, tools, and technologies mentioned. Include both hard skills (programming languages, frameworks, tools) and soft skills.

2. **Total Experience**: Calculate total years of professional experience.

3. **Education**: Extract all degrees, institutions, and years.

4. **Summary**: Write a 2-3 sentence professional summary.

Return ONLY valid JSON in this exact format:
{
  "skills": ["skill1", "skill2", "skill3"],
  "experience": "X years",
  "education": "Degree in X from Y University (Year)",
  "summary": "Professional summary here"
}

Resume Text:
`