import client from './client'

export interface WorkspaceSummary {
  id: number
  title: string
  description?: string
  status: 'ACTIVE' | 'PUBLISHED'
  memberCount: number
  sourceType: 'RECRUIT' | 'COMPETITION'
  sourceTitle?: string
  createdAt: string
}

export interface WorkspaceDetail {
  id: number
  title: string
  description?: string
  status: 'ACTIVE' | 'PUBLISHED'
  members: WorkspaceMember[]
  createdAt: string
}

export interface WorkspaceMember {
  userId: number
  nickname: string
  email: string
  profileImageUrl?: string
  role: 'LEADER' | 'MEMBER'
}

export interface WsChatMessage {
  id: number
  senderId: number
  senderNickname: string
  senderProfileImageUrl?: string
  content: string
  createdAt: string
}

export interface WsTask {
  id: number
  title: string
  description?: string
  assigneeId?: number
  assigneeNickname?: string
  status: 'TODO' | 'IN_PROGRESS' | 'DONE'
  createdAt: string
  updatedAt: string
}

export interface WsDoc {
  id: number
  title: string
  content?: string
  authorId: number
  authorNickname: string
  updatedAt: string
}

export const workspaceApi = {
  // 팀 만들기
  createFromRecruit: (recruitId: number) =>
    client.post<WorkspaceDetail>(`/recruits/${recruitId}/workspace`),

  createFromCompetitionTeam: (teamId: number) =>
    client.post<WorkspaceDetail>(`/competition-teams/${teamId}/workspace`),

  // 내 워크스페이스 목록
  getMyWorkspaces: () =>
    client.get<WorkspaceSummary[]>('/workspaces'),

  // 상세
  getWorkspace: (id: number) =>
    client.get<WorkspaceDetail>(`/workspaces/${id}`),

  // 채팅
  getChatMessages: (id: number) =>
    client.get<WsChatMessage[]>(`/workspaces/${id}/chat`),
  sendChatMessage: (id: number, content: string) =>
    client.post<WsChatMessage>(`/workspaces/${id}/chat`, { content }),

  // 칸반
  getTasks: (id: number) =>
    client.get<WsTask[]>(`/workspaces/${id}/tasks`),
  createTask: (id: number, data: { title: string; description?: string; assigneeId?: number }) =>
    client.post<WsTask>(`/workspaces/${id}/tasks`, data),
  updateTask: (id: number, taskId: number, data: { status?: string; title?: string; description?: string; assigneeId?: number }) =>
    client.patch<WsTask>(`/workspaces/${id}/tasks/${taskId}`, data),
  deleteTask: (id: number, taskId: number) =>
    client.delete(`/workspaces/${id}/tasks/${taskId}`),

  // 기획 문서
  getDocs: (id: number) =>
    client.get<WsDoc[]>(`/workspaces/${id}/docs`),
  getDoc: (id: number, docId: number) =>
    client.get<WsDoc>(`/workspaces/${id}/docs/${docId}`),
  createDoc: (id: number, data: { title: string; content?: string }) =>
    client.post<WsDoc>(`/workspaces/${id}/docs`, data),
  updateDoc: (id: number, docId: number, data: { title?: string; content?: string }) =>
    client.patch<WsDoc>(`/workspaces/${id}/docs/${docId}`, data),
  deleteDoc: (id: number, docId: number) =>
    client.delete(`/workspaces/${id}/docs/${docId}`),

  // 멤버 관리
  addMember: (id: number, userId: number) =>
    client.post<WorkspaceDetail>(`/workspaces/${id}/members`, { userId }),
  removeMember: (id: number, userId: number) =>
    client.delete(`/workspaces/${id}/members/${userId}`),

  // 공개
  publish: (id: number, data: { title: string; description: string; techStacks: string[] }) =>
    client.post<{ id: number }>(`/workspaces/${id}/publish`, data),
}
