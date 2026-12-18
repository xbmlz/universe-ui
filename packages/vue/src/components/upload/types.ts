export type UploadStatus = 'ready' | 'uploading' | 'success' | 'error'

export type UploadListType = 'text' | 'picture'

/**
 * Attachment rows are 60px (`md`) and 40px (`sm`), specified in upload.md.
 * `normal` and `small` stay accepted as deprecated aliases of `md` and `sm`.
 */
export type UploadSize = 'sm' | 'md' | 'normal' | 'small'

export interface UploadFile {
  uid: string
  name: string
  size: number
  status: UploadStatus
  percent: number
  url?: string
  error?: string
  raw?: File
}

export interface UploadHandlers {
  onProgress: (percent: number) => void
  onSuccess: (url?: string) => void
  onError: (message: string) => void
}
