// app/(dashboard)/dashboard/resumes/page.tsx

'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'react-hot-toast'
import { resumeApi } from '@/lib/api/resumeApi'

interface Resume {
  id: string
  fileName: string
  fileUrl: string
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED'
  skills: string[]
  experience?: string
  education?: string
  createdAt: string
}

export default function MyResumesPage() {
  const router = useRouter()
  const [resumes, setResumes] = useState<Resume[]>([])
  const [loading, setLoading] = useState(true)
  const [parsing, setParsing] = useState<string | null>(null)

  useEffect(() => {
    loadResumes()
  }, [])

  const loadResumes = async () => {
    try {
      setLoading(true)
      const response = await resumeApi.getAll()
      setResumes(response.data)
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleParse = async (id: string) => {
    setParsing(id)
    try {
      const response = await fetch(`/api/resumes/${id}/parse`, {
        method: 'POST',
      })
      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Parse failed')
      }
      
      toast.success('Resume parsed successfully!')
      loadResumes() // Refresh list
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setParsing(null)
    }
  }

  const getStatusBadge = (status: string) => {
    const colors = {
      PENDING: 'bg-yellow-100 text-yellow-800',
      PROCESSING: 'bg-blue-100 text-blue-800',
      COMPLETED: 'bg-green-100 text-green-800',
      FAILED: 'bg-red-100 text-red-800',
    }
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800'
  }

  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="text-center py-12">Loading...</div>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">My Resumes</h1>

      {resumes.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl shadow-sm">
          <p className="text-gray-500">No resumes uploaded yet</p>
          <a href="/dashboard/upload-resume" className="text-blue-600 hover:underline">
            Upload your first resume
          </a>
        </div>
      ) : (
        <div className="grid gap-4">
          {resumes.map((resume) => (
            <div key={resume.id} className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">{resume.fileName}</h3>
                  <p className="text-sm text-gray-500">
                    Uploaded: {new Date(resume.createdAt).toLocaleDateString()}
                  </p>
                  <div className="mt-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(resume.status)}`}>
                      {resume.status}
                    </span>
                  </div>
                  {resume.status === 'COMPLETED' && (
                    <div className="mt-3">
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Skills:</span> {resume.skills?.join(', ') || 'Not parsed'}
                      </p>
                      {resume.experience && (
                        <p className="text-sm text-gray-600">
                          <span className="font-medium">Experience:</span> {resume.experience}
                        </p>
                      )}
                    </div>
                  )}
                </div>
                <div className="flex gap-2">
                  {resume.status === 'PENDING' && (
                    <button
                      onClick={() => handleParse(resume.id)}
                      disabled={parsing === resume.id}
                      className={`px-4 py-2 rounded-lg text-sm font-medium text-white transition ${
                        parsing === resume.id
                          ? 'bg-gray-400 cursor-not-allowed'
                          : 'bg-blue-600 hover:bg-blue-700'
                      }`}
                    >
                      {parsing === resume.id ? 'Parsing...' : 'Parse with AI'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}