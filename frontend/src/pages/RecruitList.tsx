import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import { recruitsApi } from '../api/recruits'
import competitionsApi from '../api/competitions'
import { useMe } from '../hooks/useAuth'
import Badge from '../components/common/Badge'
import type { PageResponse, Recruit, CompetitionTeam } from '../types'

type MainTab = 'recruit' | 'competition'

export default function RecruitList() {
  const { data: me } = useMe()
  const navigate = useNavigate()
  const [mainTab, setMainTab] = useState<MainTab>('recruit')
  const [status, setStatus] = useState('OPEN')
  const [page, setPage] = useState(0)

  const { data, isLoading } = useQuery<PageResponse<Recruit>>({
    queryKey: ['recruits', page, status],
    queryFn: () => recruitsApi.getList({ page, size: 12, status }).then(r => r.data),
    enabled: mainTab === 'recruit',
  })

  const { data: competitionTeams = [], isLoading: teamsLoading } = useQuery<CompetitionTeam[]>({
    queryKey: ['competition-teams-all'],
    queryFn: () => competitionsApi.getAllTeams(),
    enabled: mainTab === 'competition',
  })

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">팀 빌딩 게시판</h1>
        {me && mainTab === 'recruit' && (
          <Link to="/recruit/new" className="bg-primary-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-primary-700">
            + 모집 글 쓰기
          </Link>
        )}
      </div>

      {/* 메인 탭 */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setMainTab('recruit')}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition-colors ${mainTab === 'recruit' ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 border border-gray-300 hover:border-primary-400'}`}
        >
          팀 빌딩 모집
        </button>
        <button
          onClick={() => setMainTab('competition')}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition-colors ${mainTab === 'competition' ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 border border-gray-300 hover:border-primary-400'}`}
        >
          대회 팀 모집
        </button>
      </div>

      {/* 일반 팀 빌딩 */}
      {mainTab === 'recruit' && (
        <>
          <div className="flex gap-2 mb-6">
            {[['OPEN', '모집 중'], ['CLOSED', '마감']].map(([val, label]) => (
              <button
                key={val}
                onClick={() => { setStatus(val); setPage(0) }}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${status === val ? 'bg-gray-800 text-white' : 'bg-white text-gray-600 border border-gray-300 hover:border-gray-400'}`}
              >
                {label}
              </button>
            ))}
          </div>

          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-1/2 mb-3" />
                  <div className="h-3 bg-gray-200 rounded w-full mb-2" />
                  <div className="h-3 bg-gray-200 rounded w-3/4" />
                </div>
              ))}
            </div>
          ) : data?.content.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <div className="text-5xl mb-4">📭</div>
              <p>모집 글이 없습니다.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {data?.content.map(recruit => (
                <Link key={recruit.id} to={`/recruit/${recruit.id}`}
                  className="block bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">{recruit.title}</h3>
                      {recruit.ideaSummary && (
                        <p className="text-sm text-gray-500">{recruit.ideaSummary}</p>
                      )}
                    </div>
                    <Badge variant={recruit.status === 'OPEN' ? 'success' : 'danger'} size="sm">
                      {recruit.status === 'OPEN' ? '모집 중' : '마감'}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {recruit.wantedParts.map(part => (
                      <Badge key={part} variant="primary" size="sm">{part}</Badge>
                    ))}
                    {recruit.techStacks.map(ts => (
                      <Badge key={ts} size="sm">{ts}</Badge>
                    ))}
                  </div>
                  <div className="flex items-center gap-4 text-xs text-gray-400">
                    <button
                      onClick={e => { e.preventDefault(); navigate(`/profile/${recruit.author.id}`) }}
                      className="hover:text-primary-600 hover:underline"
                    >
                      {recruit.author.nickname}
                    </button>
                    <span>{recruit.author.email}</span>
                    <span className="ml-auto">인원 {recruit.headcount}명</span>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {data && data.totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              {Array.from({ length: data.totalPages }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i)}
                  className={`w-9 h-9 rounded-lg text-sm transition-colors ${i === page ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 border border-gray-300 hover:border-primary-400'}`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {/* 대회 팀 모집 */}
      {mainTab === 'competition' && (
        <>
          {teamsLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-1/2 mb-3" />
                  <div className="h-3 bg-gray-200 rounded w-full mb-2" />
                </div>
              ))}
            </div>
          ) : competitionTeams.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <div className="text-5xl mb-4">🏆</div>
              <p>대회 팀 모집 글이 없습니다.</p>
              <Link to="/competitions" className="text-primary-600 text-sm hover:underline mt-2 inline-block">
                대회 공지 보러가기 →
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {competitionTeams.map(team => (
                <Link
                  key={team.id}
                  to={`/competitions/${team.competitionId}`}
                  className="block bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
                >
                  {/* 대회명 배너 */}
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full font-medium">
                      🏆 {team.competitionTitle}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      team.status === 'RECRUITING' ? 'bg-green-100 text-green-700' :
                      team.status === 'FULL' ? 'bg-blue-100 text-blue-700' :
                      'bg-gray-100 text-gray-500'
                    }`}>
                      {team.status === 'RECRUITING' ? '모집 중' : team.status === 'FULL' ? '모집 완료' : '마감'}
                    </span>
                  </div>

                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">{team.name}</h3>
                      {team.description && (
                        <p className="text-sm text-gray-500 line-clamp-1">{team.description}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-3">
                    {team.wantedParts.map(part => (
                      <Badge key={part} variant="primary" size="sm">{part}</Badge>
                    ))}
                    {team.techStacks.map(ts => (
                      <Badge key={ts} size="sm">{ts}</Badge>
                    ))}
                  </div>

                  <div className="flex items-center gap-4 text-xs text-gray-400">
                    <button
                      onClick={e => { e.preventDefault(); navigate(`/profile/${team.leader.id}`) }}
                      className="hover:text-primary-600 hover:underline"
                    >
                      {team.leader.nickname}
                    </button>
                    <span>{team.leader.email}</span>
                    <span className="ml-auto">{team.currentCount}/{team.headcount}명</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
