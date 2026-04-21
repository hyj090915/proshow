import client from './client'
import type { ProjectSummary } from '../types'

export interface AdminUser {
  id: number
  email: string
  nickname: string
  role: string
  verified: boolean
  grade?: number
  classNum?: number
  profileImageUrl?: string
  createdAt: string
}

export interface AdminStats {
  totalUsers: number
  totalProjects: number
  totalRecruits: number
  totalComments: number
  totalConversations: number
  totalWorkspaces: number
}

export interface PageResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
}

export const adminApi = {
  getStats: () => client.get<AdminStats>('/admin/stats'),

  // 회원
  getUsers: (page = 0, keyword?: string) =>
    client.get<PageResponse<AdminUser>>('/admin/users', { params: { page, size: 20, keyword } }),
  deleteUser: (id: number) => client.delete(`/admin/users/${id}`),
  changeUserRole: (id: number, role: string) =>
    client.patch(`/admin/users/${id}/role`, { role }),

  // 프로젝트
  getProjects: (page = 0, keyword?: string) =>
    client.get<PageResponse<ProjectSummary>>('/admin/projects', { params: { page, size: 20, keyword } }),
  updateProject: (id: number, data: any) => client.patch(`/admin/projects/${id}`, data),
  deleteProject: (id: number) => client.delete(`/admin/projects/${id}`),

  // 모집
  getRecruits: (page = 0, keyword?: string) =>
    client.get<PageResponse<any>>('/admin/recruits', { params: { page, size: 20, keyword } }),
  updateRecruit: (id: number, data: any) => client.patch(`/admin/recruits/${id}`, data),
  deleteRecruit: (id: number) => client.delete(`/admin/recruits/${id}`),
  closeRecruit: (id: number) => client.patch(`/admin/recruits/${id}/close`),

  // 댓글
  updateComment: (id: number, content: string) => client.patch(`/admin/comments/${id}`, { content }),
  deleteComment: (id: number) => client.delete(`/admin/comments/${id}`),

  // 대화
  getConversations: (page = 0, keyword?: string) =>
    client.get<PageResponse<any>>('/admin/conversations', { params: { page, size: 20, keyword } }),
  getConversationDetail: (id: number) => client.get<any>(`/admin/conversations/${id}`),
  deleteConversation: (id: number) => client.delete(`/admin/conversations/${id}`),

  // 워크스페이스
  getWorkspaces: (page = 0, keyword?: string) =>
    client.get<PageResponse<any>>('/admin/workspaces', { params: { page, size: 20, keyword } }),
  getWorkspaceDetail: (id: number) => client.get<any>(`/admin/workspaces/${id}`),
  updateWorkspace: (id: number, data: { title?: string; description?: string }) =>
    client.patch(`/admin/workspaces/${id}`, data),
  deleteWorkspace: (id: number) => client.delete(`/admin/workspaces/${id}`),
  removeWorkspaceMember: (workspaceId: number, userId: number) =>
    client.delete(`/admin/workspaces/${workspaceId}/members/${userId}`),
  deleteWorkspaceTask: (workspaceId: number, taskId: number) =>
    client.delete(`/admin/workspaces/${workspaceId}/tasks/${taskId}`),
  deleteWorkspaceDoc: (workspaceId: number, docId: number) =>
    client.delete(`/admin/workspaces/${workspaceId}/docs/${docId}`),
  deleteWorkspaceChatMessage: (workspaceId: number, messageId: number) =>
    client.delete(`/admin/workspaces/${workspaceId}/chat/${messageId}`),
}
