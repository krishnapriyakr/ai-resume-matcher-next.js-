// app/(dashboard)/dashboard/upload-resume/page.tsx

'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'react-hot-toast'
import { resumeApi } from '@/lib/api/resumeApi'

export default function UploadResumePage() {
  const router = useRouter()
  const [isUploading, setIsUploading] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [dragActive, setDragActive] = useState(false)

  //  Drag and drop handlers
  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    const files = e.dataTransfer.files
    if (files && files.length > 0) {
      const file = files[0]
      validateAndSetFile(file)
    }
  }, [])

  //  File validation
  const validateAndSetFile = (file: File) => {
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
    const maxSize = 10 * 1024 * 1024 // 10MB

    if (!allowedTypes.includes(file.type)) {
      toast.error('Only PDF, DOC, and DOCX files are allowed')
      return
    }

    if (file.size > maxSize) {
      toast.error('File size must be less than 10MB')
      return
    }

    setSelectedFile(file)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      validateAndSetFile(files[0])
    }
  }

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error('Please select a file')
      return
    }

    setIsUploading(true)
    const toastId = toast.loading('Uploading resume...')

    try {
      //  Clean API call
      const response = await resumeApi.upload(selectedFile)
      
      toast.success(response.message || 'Resume uploaded successfully!', { id: toastId })
      setSelectedFile(null)
      
      //  Reset file input
      const fileInput = document.getElementById('file-upload') as HTMLInputElement
      if (fileInput) fileInput.value = ''
      
      router.refresh()
    } catch (error: any) {
      toast.error(error.message || 'Upload failed', { id: toastId })
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Upload Resume</h1>
        <p className="text-gray-600 mt-1">Upload your resume for AI-powered job matching</p>
      </div>

      {/* Upload Area */}
      <div
        className={`border-2 border-dashed rounded-xl p-12 text-center transition-all duration-200 ${
          dragActive
            ? 'border-blue-500 bg-blue-50 scale-[1.02]'
            : 'border-gray-300 hover:border-gray-400'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        {selectedFile ? (
          <div className="space-y-4">
            <div className="text-6xl">📄</div>
            <p className="text-lg font-medium text-gray-800">{selectedFile.name}</p>
            <p className="text-sm text-gray-500">
              {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => setSelectedFile(null)}
                className="text-sm text-red-500 hover:text-red-700 font-medium"
              >
                Remove
              </button>
              <button
                onClick={handleUpload}
                disabled={isUploading}
                className={`px-6 py-2 rounded-lg text-sm font-medium text-white transition ${
                  isUploading
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {isUploading ? 'Uploading...' : 'Upload Now'}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-7xl">📤</div>
            <p className="text-lg text-gray-600">
              Drag and drop your resume here
            </p>
            <p className="text-sm text-gray-400">
              or click to browse files
            </p>
            <p className="text-xs text-gray-400 mt-2">
              Supports PDF, DOC, DOCX • Max 10MB
            </p>
          </div>
        )}
      </div>

      {/* Hidden File Input */}
      <div className="mt-4 text-center">
        <input
          type="file"
          id="file-upload"
          className="hidden"
          accept=".pdf,.doc,.docx"
          onChange={handleFileChange}
        />
        <label
          htmlFor="file-upload"
          className="inline-block px-6 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg cursor-pointer transition font-medium text-gray-700"
        >
          Browse Files
        </label>
      </div>

      {/* Upload Status */}
      {isUploading && (
        <div className="mt-4 p-4 bg-blue-50 rounded-lg text-center">
          <p className="text-blue-600">Processing your resume...</p>
        </div>
      )}
    </div>
  )
}