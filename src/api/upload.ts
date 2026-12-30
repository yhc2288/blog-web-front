import request from './request'

/** 上传文件到 OSS，POST /upload，data 为可直接访问的 URL */
export function uploadFile(file: File) {
  const formData = new FormData()
  formData.append('file', file)
  return request.post<string>('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}
