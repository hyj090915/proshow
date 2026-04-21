import client from './client'
import type { Project, ProjectSummary, PageResponse, Comment } from '../types'

export const projectsApi = {
  getList: (params: { page?: number; size?: number; techStack?: string; type?: string; sort?: string }) =>
    client.get<PageResponse<ProjectSummary>>('/projects', { params }),

  getById: (id: number) => client.get<Project>(`/projects/${id}`),

  create: (data: object) => client.post<Project>('/projects', data),

  update: (id: number, data: object) => client.patch<Project>(`/projects/${id}`, data),

  delete: (id: number) => client.delete(`/projects/${id}`),

  uploadImage: (id: number, file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return client.post<{ url: string }>(`/projects/${id}/image`, formData)
  },

  uploadImages: (id: number, files: File[]) => {
    const formData = new FormData()
    files.forEach(f => formData.append('files', f))
    return client.post<string[]>(`/projects/${id}/images`, formData)
  },

  toggleLike: (id: number) => client.post<{ liked: boolean; likeCount: number }>(`/projects/${id}/like`),

  getComments: (id: number) => client.get<Comment[]>(`/projects/${id}/comments`),

  createComment: (id: number, content: string) =>
    client.post<Comment>(`/projects/${id}/comments`, { content }),

  deleteComment: (projectId: number, commentId: number) =>
    client.delete(`/projects/${projectId}/comments/${commentId}`),

  getChatMessages: (id: number) =>
    client.get(`/projects/${id}/chat`),

  sendChatMessage: (id: number, content: string) =>
    client.post(`/projects/${id}/chat`, { content }),
}
