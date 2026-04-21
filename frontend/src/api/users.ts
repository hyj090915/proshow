import client from './client'
import type { User, ProjectSummary } from '../types'

export const usersApi = {
  getProfile: (id: number) => client.get<User>(`/users/${id}`),

  searchUsers: (q: string) => client.get<User[]>(`/users/search?q=${encodeURIComponent(q)}`),

  getUserProjects: (id: number) => client.get<ProjectSummary[]>(`/users/${id}/projects`),

  updateProfile: (data: { nickname?: string; bio?: string; techStacks?: string[]; grade?: number | null; classNum?: number | null }) =>
    client.patch<User>('/users/me', data),

  uploadProfileImage: (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return client.patch<{ url: string }>('/users/me/image', formData)
  },
}
