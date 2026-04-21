import client from './client'
import type { Recruit, RecruitRequest, PageResponse } from '../types'

export const recruitsApi = {
  getList: (params: { page?: number; size?: number; status?: string }) =>
    client.get<PageResponse<Recruit>>('/recruits', { params }),

  getById: (id: number) => client.get<Recruit>(`/recruits/${id}`),

  create: (data: object) => client.post<Recruit>('/recruits', data),

  close: (id: number) => client.patch(`/recruits/${id}/close`),

  delete: (id: number) => client.delete(`/recruits/${id}`),

  sendRequest: (id: number, data: { receiverId: number; message: string }) =>
    client.post(`/recruits/${id}/requests`, data),

  getReceivedRequests: () => client.get<RecruitRequest[]>('/requests/received'),

  getSentRequests: () => client.get<RecruitRequest[]>('/requests/sent'),

  acceptRequest: (id: number) => client.patch(`/requests/${id}/accept`),

  rejectRequest: (id: number) => client.patch(`/requests/${id}/reject`),
}
