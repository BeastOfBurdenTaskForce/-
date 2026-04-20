import { httpPost } from '@/utils/http'

export interface AiChatResponse {
  code: number
  message: string
  data: {
    reply: string
    suggestions: string[]
  }
}

export const sendAiMessage = (message: string) =>
  httpPost<AiChatResponse>('/ai/chat', { message })
