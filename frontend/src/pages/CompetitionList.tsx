import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import competitionsApi from '../api/competitions'
import { Competition, PageResponse } from '../types'
import { useMe } from '../hooks/useAuth'

const STATUS_LABELS: Record<string, string> = { UPCOMING: '예정', OPEN: '진행중', CLOSED: '마감' }
const STATUS_COLORS: Record<string, string> = {
  UPCOMING: 'bg-yellow-100 text-yellow-700',
  OPEN: 'bg-green-100 text-green-700',
  CLOSED: 'bg-gray-100 text-gray-500',
}
const TYPE_LABELS: Record<string, string> = { INTERNAL: '교내', EXTERNAL: '교외' }

export default function CompetitionList() {
  const { data: me } = useMe()
  const [page, setPage] = useState(0)
  const [statusFilter, setStatusFilter] = useState('')
  const [typeFilter, setTypeFilter] = useState('')

  const { data, isLoading } = useQuery<PageResponse<Competition>>({
    queryKey: ['competitions', page, statusFilter, typeFilter],
    queryFn: () => competitionsApi.getList({
      page, size: 9,
      status: statusFilter || undefined,
      type: typeFilter || undefined,
    }),
  })

  const isAdmin = me?.role === 'ADMIN' || me?.role === 'SUPER_ADMIN'

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* 헤더 */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">대회 공지</h1>
          <p className="text-sm text-gray-500 mt-1">교내외 대회 정보를 확인하고 팀을 구성해보세요</p>
        </div>
        {isAdmin && (
          <Link
            to="/competitions/new"
            className="bg-primary-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-primary-700"
          >
            + 대회 등록
          </Link>
        )}
      </div>

      {/* 필터 */}
      <div className="flex flex-wrap gap-2 mb-6">
        <div className="flex gap-1">
          {['', 'UPCOMING', 'OPEN', 'CLOSED'].map(s => (
            <button
              key={s}
              onClick={() => { setStatusFilter(s); setPage(0) }}
              className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                statusFilter === s
                  ? 'bg-primary-600 text-white border-primary-600'
                  : 'border-gray-300 text-gray-600 hover:border-primary-500'
              }`}
            >
              {s === '' ? '전체' : STATUS_LABELS[s]}
            </button>
          ))}
        </div>
        <div className="flex gap-1 ml-4">
          {['', 'INTERNAL', 'EXTERNAL'].map(t => (
            <button
              key={t}
              onClick={() => { setTypeFilter(t); setPage(0) }}
              className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                typeFilter === t
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'border-gray-300 text-gray-600 hover:border-indigo-500'
              }`}
            >
              {t === '' ? '교내+교외' : TYPE_LABELS[t]}
            </button>
          ))}
        </div>
      </div>

      {/* 목록 */}
      {isLoading ? (
        <div className="text-center py-20 text-gray-400">로딩 중...</div>
      ) : data?.content.length === 0 ? (
        <div className="text-center py-20 text-gray-400">등록된 대회가 없습니다.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {data?.content.map(c => (
            <Link key={c.id} to={`/competitions/${c.id}`} className="block">
              <div className="bg-white rounded-xl border border-gray-200 hover:shadow-md transition-shadow overflow-hidden">
                {/* 포스터 썸네일 */}
                {c.imageUrl ? (
                  <img src={c.imageUrl} alt={c.title} className="w-full h-40 object-cover" />
                ) : (
                  <div className="w-full h-40 bg-gradient-to-br from-indigo-50 to-primary-50 flex items-center justify-center text-4xl">
                    🏆
                  </div>
                )}
                <div className="p-5">
                {/* 배지 */}
                <div className="flex items-center gap-2 mb-3">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLORS[c.status]}`}>
                    {STATUS_LABELS[c.status]}
                  </span>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    c.type === 'INTERNAL' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'
                  }`}>
                    {TYPE_LABELS[c.type]}
                  </span>
                </div>

                {/* 제목 */}
                <h2 className="font-semibold text-gray-900 mb-1 line-clamp-2">{c.title}</h2>
                {c.organizer && (
                  <p className="text-xs text-gray-500 mb-2">주관: {c.organizer}</p>
                )}

                {/* 설명 */}
                <p className="text-sm text-gray-600 line-clamp-2 mb-4">{c.description}</p>

                {/* 메타 */}
                <div className="flex items-center justify-between text-xs text-gray-500 border-t pt-3">
                  <div className="space-y-0.5">
                    {c.registrationDeadline && (
                      <p>접수 마감: {new Date(c.registrationDeadline).toLocaleDateString('ko-KR')}</p>
                    )}
                    {c.prize && <p className="text-yellow-600 font-medium">🏆 {c.prize}</p>}
                  </div>
                  <div className="text-right">
                    <p>팀 {c.teamCount}개 구성 중</p>
                    <p>팀 규모: {c.minTeamSize}~{c.maxTeamSize}명</p>
                  </div>
                </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* 페이지네이션 */}
      {data && data.totalPages > 1 && (
        <div className="flex justify-center gap-1 mt-8">
          {Array.from({ length: data.totalPages }, (_, i) => (
            <button
              key={i}
              onClick={() => setPage(i)}
              className={`w-8 h-8 rounded text-sm ${
                page === i ? 'bg-primary-600 text-white' : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
