export interface ImageViewerImage {
  src: string
  alt?: string
}

/** `dialog` approximates the native preview window with a centred window. */
export type ImageViewerMode = 'overlay' | 'dialog'
