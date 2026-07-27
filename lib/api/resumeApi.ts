// lib/api/resumeApi.ts

import { apiRequest, apiUpload } from './index'

export interface Resume {
  id: string
  userId: string
  fileName: string
  fileUrl: string
  fileSize: number
  fileType: string
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED'
  skills: string[]
  experience?: string
  education?: string
  matchScore?: number
  createdAt: string
  updatedAt: string
}

export const resumeApi = {
  //  Upload a resume
  upload: async (file: File): Promise<{ message: string; data: Resume }> => {
    const formData = new FormData()
    formData.append('resume', file)
    
    return apiUpload('/api/resumes', formData)
  },

  //  Get all resumes for current user
  getAll: async (): Promise<{ data: Resume[] }> => {
    return apiRequest('/api/resumes')
  },

  //  Get a single resume by ID
  getById: async (id: string): Promise<{ data: Resume }> => {
    return apiRequest(`/api/resumes/${id}`)
  },

  //  Delete a resume
  delete: async (id: string): Promise<{ message: string }> => {
    return apiRequest(`/api/resumes/${id}`, { method: 'DELETE' })
  },

  //  Get resume parsing status
  getStatus: async (id: string): Promise<{ data: { status: string; parsedData?: any } }> => {
    return apiRequest(`/api/resumes/${id}/status`)
  },
}