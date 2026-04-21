import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { recruitsApi } from '../api/recruits'
import competitionsApi from '../api/competitions'
import { useMe } from '../hooks/useAuth'
import Badge from '../components/common/Badge'
import type { RecruitRequest, CompetitionTeamRequest } from '../types'

const statusBadge = (status: string) => {
  const map = {
    PENDING: { variant: 'warning' as const, label: '대기 중' },
    ACCEPTED: { variant: 'success' as const, label: '수락됨' },
    REJECTED: { variant: 'danger' as const, label: '거절됨' }
  }
  return map[status as keyof typeof map] || { variant: 'default' as const, label: status }
}

type Section = 'recruit' | 'competition'
type Tab = 'received' | 'sent'

export default function Requests() {
  const { data: me } = useMe()
  const qc = useQueryClient()
  const [section, setSection] = useState<Section>('recruit')
  const [tab, setTab] = useState<Tab>('received')

  // 팀빌딩 요청
  const recruitReceived = useQuery<RecruitRequest[]>({
    queryKey: ['requests', 'received'],
    queryFn: () => recruitsApi.getReceivedRequests().then(r => r.data),
    enabled: !!me,
  })
  const recruitSent = useQuery<RecruitRequest[]>({
    queryKey: ['requests', 'sent'],
    queryFn: () => recruitsApi.getSentRequests().then(r => r.data),
    enabled: !!me,
  })
  const recruitAccept = useMutation({
    mutationFn: (id: number) => recruitsApi.acceptRequest(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['requests', 'received'] }),
  })
  const recruitReject = useMutation({
    mutationFn: (id: number) => recruitsApi.rejectRequest(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['requests', 'received'] }),
  })

  // 대회 팀 요청
  const compReceived = useQuery<CompetitionTeamRequest[]>({
    queryKey: ['comp-requests', 'received'],
    queryFn: () => competitionsApi.getReceivedRequests(),
    enabled: !!me,
  })
  const compSent = useQuery<CompetitionTeamRequest[]>({
    queryKey: ['comp-requests', 'sent'],
    queryFn: () => competitionsApi.getSentRequests(),
    enabled: !!me,
  })
  const compAccept = useMutation({
    mutationFn: (id: number) => competitionsApi.acceptRequest(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['comp-requests', 'received'] }),
    onError: (e: any) => alert(e.response?.data?.message || '수락에 실패했습니다.'),
  })
  const compReject = useMutation({
    mutationFn: (id: number) => competitionsApi.rejectRequest(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['comp-requests', 'received'] }),
  })

  if (!me) return <div className="text-center py-16 text-gray-400">로그인이 필요합니다.</div>

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">요청 목록</h1>

      {/* 섹션 탭 */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setSection('recruit')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            section === 'recruit' ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 border border-gray-300 hover:border-primary-400'
          }`}
        >
          팀빌딩 요청
        </button>
        <button
          onClick={() => setSection('competition')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            section === 'competition' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 border border-gray-300 hover:border-indigo-400'
          }`}
        >
          대회 팀 요청
        </button>
      </div>

      {/* 받은/보낸 탭 */}
      <div className="flex gap-2 mb-6">
        {(['received', 'sent'] as Tab[]).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-lg text-sm transition-colors ${
              tab === t ? 'bg-gray-800 text-white' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {t === 'received' ? '받은 요청' : '보낸 요청'}
          </button>
        ))}
      </div>

      {/* 팀빌딩 요청 목록 */}
      {section === 'recruit' && (
        <div className="space-y-4">
          {(() => {
            const list = tab === 'received' ? recruitReceived.data : recruitSent.data
            if (!list || list.length === 0)
              return (
                <div className="text-center py-12 text-gray-400">
                  <div className="text-4xl mb-3">📭</div>
                  <p>{tab === 'received' ? '받은 요청이 없습니다.' : '보낸 요청이 없습니다.'}</p>
                </div>
              )
            return list.map(req => (
              <div key={req.id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-medium text-gray-900">
                      {tab === 'received' ? req.sender.nickname : req.receiver.nickname}
                      <span className="text-gray-400 text-sm font-normal ml-2">
                        {tab === 'received' ? req.sender.email : req.receiver.email}
                      </span>
                    </p>
                    <p className="text-sm text-gray-500 mt-0.5">
                      모집 글: <span className="text-primary-600">{req.recruit.title}</span>
                    </p>
                  </div>
                  <Badge variant={statusBadge(req.status).variant} size="sm">
                    {statusBadge(req.status).label}
                  </Badge>
                </div>
                {req.message && (
                  <p className="text-sm text-gray-600 bg-gray-50 rounded-lg p-3 mb-3">{req.message}</p>
                )}
                <div className="flex items-center justify-between">
                  <p className="text-xs text-gray-400">{new Date(req.createdAt).toLocaleDateString()}</p>
                  {tab === 'received' && req.status === 'PENDING' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => recruitReject.mutate(req.id)}
                        className="px-4 py-1.5 border border-red-200 text-red-600 rounded-lg text-sm hover:bg-red-50"
                      >
                        거절
                      </button>
                      <button
                        onClick={() => recruitAccept.mutate(req.id)}
                        className="px-4 py-1.5 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700"
                      >
                        수락
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          })()}
        </div>
      )}

      {/* 대회 팀 요청 목록 */}
      {section === 'competition' && (
        <div className="space-y-4">
          {(() => {
            const list = tab === 'received' ? compReceived.data : compSent.data
            if (!list || list.length === 0)
              return (
                <div className="text-center py-12 text-gray-400">
                  <div className="text-4xl mb-3">📭</div>
                  <p>{tab === 'received' ? '받은 요청이 없습니다.' : '보낸 요청이 없습니다.'}</p>
                </div>
              )
            return list.map(req => (
              <div key={req.id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-medium text-gray-900">
                      {tab === 'received' ? req.sender.nickname : req.receiver.nickname}
                      <span className="text-gray-400 text-sm font-normal ml-2">
                        {tab === 'received' ? req.sender.email : req.receiver.email}
                      </span>
                    </p>
                    <p className="text-sm text-gray-500 mt-0.5">
                      팀:{' '}
                      <Link to={`/competitions/${req.team.competitionId}`} className="text-indigo-600 hover:underline">
                        {req.team.name}
                      </Link>
                      <span className="text-gray-400 ml-1">({req.team.competitionTitle})</span>
                    </p>
                    {req.part && (
                      <p className="text-xs text-gray-500 mt-0.5">지원 파트: <span className="font-medium">{req.part}</span></p>
                    )}
                  </div>
                  <Badge variant={statusBadge(req.status).variant} size="sm">
                    {statusBadge(req.status).label}
                  </Badge>
                </div>
                {req.message && (
                  <p className="text-sm text-gray-600 bg-gray-50 rounded-lg p-3 mb-3">{req.message}</p>
                )}
                <div className="flex items-center justify-between">
                  <p className="text-xs text-gray-400">{new Date(req.createdAt).toLocaleDateString()}</p>
                  {tab === 'received' && req.status === 'PENDING' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => compReject.mutate(req.id)}
                        className="px-4 py-1.5 border border-red-200 text-red-600 rounded-lg text-sm hover:bg-red-50"
                      >
                        거절
                      </button>
                      <button
                        onClick={() => compAccept.mutate(req.id)}
                        className="px-4 py-1.5 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700"
                      >
                        수락
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          })()}
        </div>
      )}
    </div>
  )
}
