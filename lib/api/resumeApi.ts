import { apiRequest, apiUpload } from './index'

export type ResumeStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED'

export interface Resume {
  id: string
  userId: string
  fileName: string
  fileUrl: string
  fileSize: number
  fileType: string
  status: ResumeStatus
  skills: string[]
  experience?: string | null
  education?: string | null
  matchScore?: number | null
  parsedAt?: string | null
  summary?: string
  createdAt: string
  updatedAt: string
}

export const resumeApi = {
  upload: async (file: File): Promise<{ message: string; data: Resume }> => {
    const formData = new FormData()
    formData.append('resume', file)
    return apiUpload('/api/resumes', formData)
  },

  getAll: async (): Promise<{ data: Resume[] }> => {
    return apiRequest('/api/resumes')
  },

  getById: async (id: string): Promise<{ data: Resume }> => {
    return apiRequest(`/api/resumes/${id}`)
  },

  parse: async (id: string): Promise<{ message: string; data: Resume }> => {
    return apiRequest(`/api/resumes/${id}/parse`, { method: 'POST' })
  },

  delete: async (id: string): Promise<{ message: string }> => {
    return apiRequest(`/api/resumes/${id}`, { method: 'DELETE' })
  },

  getStatus: async (
    id: string
  ): Promise<{ data: { status: ResumeStatus; parsedData?: Record<string, unknown> } }> => {
    return apiRequest(`/api/resumes/${id}/status`)
  },

  getFileUrl: (id: string): string => `/api/resumes/${id}/file`,
}
