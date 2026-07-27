// lib/api/index.ts

//  Base API client with error handling
export async function apiRequest<T = any>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(endpoint, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.error || data.message || 'API request failed')
  }

  return data
}

//  For file uploads (multipart/form-data)
export async function apiUpload<T = any>(
  endpoint: string,
  formData: FormData
): Promise<T> {
  const response = await fetch(endpoint, {
    method: 'POST',
    body: formData,
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.error || data.message || 'Upload failed')
  }

  return data
}