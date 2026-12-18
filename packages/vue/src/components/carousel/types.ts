export interface CarouselItem {
  key?: string
  image?: string
  alt?: string
  title?: string
  description?: string
}

export type CarouselHeight = number | string

export interface CarouselProps {
  items?: CarouselItem[]
  modelValue?: number
  height?: CarouselHeight
  autoplay?: boolean
  interval?: number
  loop?: boolean
  showArrows?: boolean
  showIndicators?: boolean
  pauseOnHover?: boolean
  label?: string
  previousLabel?: string
  nextLabel?: string
}
