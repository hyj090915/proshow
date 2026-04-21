import client from './client'
import { Competition, CompetitionTeam, CompetitionTeamRequest, PageResponse } from '../types'

const competitionsApi = {
  // 대회 공지
  getList: (params?: { page?: number; size?: number; status?: string; type?: string }) =>
    client.get<PageResponse<Competition>>('/competitions', { params }).then(r => r.data),

  getById: (id: number) =>
    client.get<Competition>(`/competitions/${id}`).then(r => r.data),

  create: (data: {
    title: string; description: string; type: string; organizer?: string;
    applyUrl?: string; prize?: string; registrationDeadline?: string;
    competitionStartDate?: string; competitionEndDate?: string;
    maxTeamSize: number; minTeamSize: number; status: string;
  }) => client.post<Competition>('/competitions', data).then(r => r.data),

  update: (id: number, data: Partial<Parameters<typeof competitionsApi.create>[0]>) =>
    client.patch<Competition>(`/competitions/${id}`, data).then(r => r.data),

  delete: (id: number) =>
    client.delete(`/competitions/${id}`),

  uploadPoster: (id: number, file: File) => {
    const form = new FormData()
    form.append('file', file)
    return client.post<{ url: string }>(`/competitions/${id}/poster`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then(r => r.data)
  },

  // 팀 빌딩
  getAllTeams: () =>
    client.get<CompetitionTeam[]>('/competition-teams').then(r => r.data),

  getTeams: (competitionId: number) =>
    client.get<CompetitionTeam[]>(`/competitions/${competitionId}/teams`).then(r => r.data),

  getTeam: (competitionId: number, teamId: number) =>
    client.get<CompetitionTeam>(`/competitions/${competitionId}/teams/${teamId}`).then(r => r.data),

  createTeam: (competitionId: number, data: {
    name: string; description?: string; headcount: number;
    leaderPart: string; wantedParts?: string[]; techStacks?: string[];
  }) => client.post<CompetitionTeam>(`/competitions/${competitionId}/teams`, data).then(r => r.data),

  closeTeam: (competitionId: number, teamId: number) =>
    client.patch(`/competitions/${competitionId}/teams/${teamId}/close`),

  deleteTeam: (competitionId: number, teamId: number) =>
    client.delete(`/competitions/${competitionId}/teams/${teamId}`),

  // 참여 요청
  sendJoinRequest: (competitionId: number, teamId: number, data: { message?: string; part?: string }) =>
    client.post(`/competitions/${competitionId}/teams/${teamId}/requests`, data),

  getReceivedRequests: () =>
    client.get<CompetitionTeamRequest[]>('/competition-requests/received').then(r => r.data),

  getSentRequests: () =>
    client.get<CompetitionTeamRequest[]>('/competition-requests/sent').then(r => r.data),

  acceptRequest: (id: number) =>
    client.patch(`/competition-requests/${id}/accept`),

  rejectRequest: (id: number) =>
    client.patch(`/competition-requests/${id}/reject`),
}

export default competitionsApi
