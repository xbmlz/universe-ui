export type ChatBubblePlacement = 'start' | 'end'

export interface ChatBubbleProps {
  content?: string
  authorName?: string
  avatar?: string
  time?: string
  placement?: ChatBubblePlacement
}
