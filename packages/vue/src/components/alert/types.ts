import type { NoticeAction, NoticeType } from '../notice/types'

export type AlertType = NoticeType

export type AlertAction = NoticeAction

export interface AlertProps {
  open?: boolean
  type?: AlertType
  title?: string
  description?: string
  closable?: boolean
  showIcon?: boolean
  center?: boolean
  banner?: boolean
  maxLines?: number
  actions?: AlertAction[]
}
