import client from './client'

export interface ConversationResponse {
  id: number
  otherUser: {
    id: number
    nickname: string
    email: string
    profileImageUrl?: string
  }
  lastMessage?: string
  lastMessageAt: string
  unreadCount: number
}

export interface MessageResponse {
  id: number
  senderId: number
  content: string
  read: boolean
  createdAt: string
}

export const messagesApi = {
  getOrCreate: (targetUserId: number) =>
    client.post<ConversationResponse>(`/conversations?targetUserId=${targetUserId}`),

  getConversations: () =>
    client.get<ConversationResponse[]>('/conversations'),

  getMessages: (conversationId: number) =>
    client.get<MessageResponse[]>(`/conversations/${conversationId}/messages`),

  sendMessage: (conversationId: number, content: string) =>
    client.post<MessageResponse>(`/conversations/${conversationId}/messages`, { content }),
}
