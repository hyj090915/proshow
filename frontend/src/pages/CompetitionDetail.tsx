import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import competitionsApi from '../api/competitions'
import { workspaceApi } from '../api/workspace'
import { Competition, CompetitionTeam } from '../types'
import { useMe } from '../hooks/useAuth'

const STATUS_LABELS: Record<string, string> = { UPCOMING: '예정', OPEN: '진행중', CLOSED: '마감' }
const TEAM_STATUS_LABELS: Record<string, string> = { RECRUITING: '모집중', FULL: '모집완료', CLOSED: '마감' }
const TEAM_STATUS_COLORS: Record<string, string> = {
  RECRUITING: 'bg-green-100 text-green-700',
  FULL: 'bg-blue-100 text-blue-700',
  CLOSED: 'bg-gray-100 text-gray-500',
}

export default function CompetitionDetail() {
  const { id } = useParams<{ id: string }>()
  const competitionId = Number(id)
  const navigate = useNavigate()
  const qc = useQueryClient()
  const { data: me } = useMe()

  const [requestModal, setRequestModal] = useState<{ teamId: number; teamName: string } | null>(null)
  const [message, setMessage] = useState('')
  const [part, setPart] = useState('')

  const { data: competition, isLoading } = useQuery<Competition>({
    queryKey: ['competition', competitionId],
    queryFn: () => competitionsApi.getById(competitionId),
  })

  const { data: teams = [] } = useQuery<CompetitionTeam[]>({
    queryKey: ['competition-teams', competitionId],
    queryFn: () => competitionsApi.getTeams(competitionId),
  })

  const isAdmin = me?.role === 'ADMIN' || me?.role === 'SUPER_ADMIN'

  const deleteCompetition = useMutation({
    mutationFn: () => competitionsApi.delete(competitionId),
    onSuccess: () => navigate('/competitions'),
  })

  const sendRequest = useMutation({
    mutationFn: ({ teamId }: { teamId: number }) =>
      competitionsApi.sendJoinRequest(competitionId, teamId, { message, part }),
    onSuccess: () => {
      alert('참여 요청을 보냈습니다!')
      setRequestModal(null)
      setMessage('')
      setPart('')
    },
    onError: (e: any) => alert(e.response?.data?.message || '요청에 실패했습니다.'),
  })

  const createWorkspace = useMutation({
    mutationFn: (teamId: number) => workspaceApi.createFromCompetitionTeam(teamId).then(r => r.data),
    onSuccess: (workspace) => {
      qc.invalidateQueries({ queryKey: ['competition-teams', competitionId] })
      navigate(`/workspace/${workspace.id}`)
    },
    onError: (e: any) => alert(e.response?.data?.message || '워크스페이스 생성에 실패했습니다.'),
  })

  const closeTeam = useMutation({
    mutationFn: (teamId: number) => competitionsApi.closeTeam(competitionId, teamId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['competition-teams', competitionId] }),
  })

  const deleteTeam = useMutation({
    mutationFn: (teamId: number) => competitionsApi.deleteTeam(competitionId, teamId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['competition-teams', competitionId] }),
  })

  if (isLoading) return <div className="text-center py-20 text-gray-400">로딩 중...</div>
  if (!competition) return <div className="text-center py-20 text-gray-400">대회를 찾을 수 없습니다.</div>

  const isClosed = competition.status === 'CLOSED'

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* 포스터 */}
      {competition.imageUrl && (
        <div className="mb-6 rounded-xl overflow-hidden border border-gray-200">
          <img
            src={competition.imageUrl}
            alt={`${competition.title} 포스터`}
            className="w-full max-h-96 object-contain bg-gray-50"
          />
        </div>
      )}

      {/* 대회 정보 */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
              competition.status === 'OPEN' ? 'bg-green-100 text-green-700' :
              competition.status === 'UPCOMING' ? 'bg-yellow-100 text-yellow-700' :
              'bg-gray-100 text-gray-500'
            }`}>
              {STATUS_LABELS[competition.status]}
            </span>
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
              competition.type === 'INTERNAL' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'
            }`}>
              {competition.type === 'INTERNAL' ? '교내' : '교외'}
            </span>
          </div>
          {isAdmin && (
            <div className="flex gap-2">
              <Link
                to={`/competitions/${competitionId}/edit`}
                className="text-sm text-gray-500 hover:text-primary-600 border border-gray-300 px-3 py-1 rounded-lg"
              >
                수정
              </Link>
              <button
                onClick={() => { if (confirm('대회를 삭제하시겠습니까?')) deleteCompetition.mutate() }}
                className="text-sm text-red-500 hover:text-red-700 border border-red-200 px-3 py-1 rounded-lg"
              >
                삭제
              </button>
            </div>
          )}
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-2">{competition.title}</h1>
        {competition.organizer && <p className="text-sm text-gray-500 mb-4">주관: {competition.organizer}</p>}

        <p className="text-gray-700 whitespace-pre-wrap mb-6">{competition.description}</p>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm border-t pt-4">
          {competition.registrationDeadline && (
            <div>
              <span className="text-gray-500 block text-xs">접수 마감</span>
              <span className="font-medium">{new Date(competition.registrationDeadline).toLocaleDateString('ko-KR')}</span>
            </div>
          )}
          {competition.competitionStartDate && (
            <div>
              <span className="text-gray-500 block text-xs">대회 시작</span>
              <span className="font-medium">{competition.competitionStartDate}</span>
            </div>
          )}
          {competition.competitionEndDate && (
            <div>
              <span className="text-gray-500 block text-xs">대회 종료</span>
              <span className="font-medium">{competition.competitionEndDate}</span>
            </div>
          )}
          <div>
            <span className="text-gray-500 block text-xs">팀 규모</span>
            <span className="font-medium">{competition.minTeamSize}~{competition.maxTeamSize}명</span>
          </div>
          {competition.prize && (
            <div>
              <span className="text-gray-500 block text-xs">시상</span>
              <span className="font-medium text-yellow-600">🏆 {competition.prize}</span>
            </div>
          )}
        </div>

        {competition.applyUrl && (
          <a
            href={competition.applyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-1 text-sm text-primary-600 hover:underline"
          >
            공식 접수 페이지 →
          </a>
        )}
      </div>

      {/* 팀 목록 */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">구성된 팀 ({teams.length})</h2>
        {me && !isClosed && (
          <Link
            to={`/competitions/${competitionId}/teams/new`}
            className="bg-primary-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-primary-700"
          >
            + 팀 만들기
          </Link>
        )}
      </div>

      {teams.length === 0 ? (
        <div className="bg-gray-50 rounded-xl border-2 border-dashed border-gray-200 py-12 text-center">
          <p className="text-gray-400 mb-2">아직 구성된 팀이 없습니다.</p>
          {me && !isClosed && (
            <Link to={`/competitions/${competitionId}/teams/new`} className="text-primary-600 text-sm hover:underline">
              첫 번째 팀을 만들어보세요!
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {teams.map(team => {
            const isLeader = me?.id === team.leader.id
            const isMember = team.members.some(m => m.userId === me?.id)

            return (
              <div key={team.id} className="bg-white rounded-xl border border-gray-200 p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-gray-900">{team.name}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${TEAM_STATUS_COLORS[team.status]}`}>
                        {TEAM_STATUS_LABELS[team.status]}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">
                      팀장: {team.leader.nickname} ({team.leader.email}) · {team.currentCount}/{team.headcount}명
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {isLeader && (
                      <>
                        {team.status === 'RECRUITING' && (
                          <button
                            onClick={() => { if (confirm('모집을 마감하시겠습니까?')) closeTeam.mutate(team.id) }}
                            className="text-xs border border-gray-300 text-gray-600 px-2 py-1 rounded hover:bg-gray-50"
                          >
                            마감만
                          </button>
                        )}
                        <button
                          onClick={() => {
                            if (confirm('모집을 마감하고 프로젝트 워크스페이스를 생성하시겠습니까?\n팀원들과 함께 프로젝트를 관리할 수 있습니다.'))
                              createWorkspace.mutate(team.id)
                          }}
                          disabled={createWorkspace.isPending}
                          className="text-xs bg-primary-600 text-white px-2 py-1 rounded hover:bg-primary-700 disabled:opacity-50"
                        >
                          {createWorkspace.isPending ? '생성 중...' : '팀 프로젝트 시작'}
                        </button>
                        <button
                          onClick={() => { if (confirm('팀을 삭제하시겠습니까?')) deleteTeam.mutate(team.id) }}
                          className="text-xs border border-red-200 text-red-500 px-2 py-1 rounded hover:bg-red-50"
                        >
                          삭제
                        </button>
                      </>
                    )}
                    {me && !isLeader && !isMember && team.status === 'RECRUITING' && (
                      <button
                        onClick={() => setRequestModal({ teamId: team.id, teamName: team.name })}
                        className="text-xs bg-primary-600 text-white px-3 py-1 rounded hover:bg-primary-700"
                      >
                        참여 요청
                      </button>
                    )}
                    {isMember && !isLeader && (
                      <span className="text-xs text-gray-400 px-2 py-1">참여 중</span>
                    )}
                  </div>
                </div>

                {team.description && (
                  <p className="text-sm text-gray-600 mb-3">{team.description}</p>
                )}

                <div className="flex flex-wrap gap-4 text-xs">
                  {team.wantedParts.length > 0 && (
                    <div>
                      <span className="text-gray-500">모집 파트: </span>
                      {team.wantedParts.map(p => (
                        <span key={p} className="inline-block bg-orange-50 text-orange-600 border border-orange-200 px-2 py-0.5 rounded-full mr-1">
                          {p}
                        </span>
                      ))}
                    </div>
                  )}
                  {team.techStacks.length > 0 && (
                    <div>
                      <span className="text-gray-500">기술스택: </span>
                      {team.techStacks.map(t => (
                        <span key={t} className="inline-block bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full mr-1">
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* 현재 팀원 */}
                {team.members.length > 0 && (
                  <div className="mt-3 pt-3 border-t">
                    <p className="text-xs text-gray-500 mb-2">현재 팀원</p>
                    <div className="flex flex-wrap gap-2">
                      {team.members.map(m => (
                        <Link key={m.userId} to={`/profile/${m.userId}`}
                          className="flex items-center gap-1.5 text-xs bg-gray-50 rounded-lg px-2 py-1 hover:bg-gray-100"
                        >
                          {m.profileImageUrl ? (
                            <img src={m.profileImageUrl} className="w-4 h-4 rounded-full object-cover" alt="" />
                          ) : (
                            <div className="w-4 h-4 rounded-full bg-primary-100 flex items-center justify-center text-[10px] text-primary-600">
                              {m.nickname[0]}
                            </div>
                          )}
                          <span className="font-medium">{m.nickname}</span>
                          <span className="text-gray-400">{m.part}</span>
                          {m.role === 'LEADER' && <span className="text-yellow-500">👑</span>}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* 참여 요청 모달 */}
      {requestModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="font-semibold text-gray-900 mb-1">팀 참여 요청</h3>
            <p className="text-sm text-gray-500 mb-4">"{requestModal.teamName}" 팀에 참여 요청을 보냅니다.</p>

            <div className="space-y-3">
              <div>
                <label className="block text-sm text-gray-700 mb-1">지원 파트</label>
                <input
                  value={part}
                  onChange={e => setPart(e.target.value)}
                  placeholder="예) 프론트엔드, 백엔드, 디자이너"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-1">자기소개 메시지 (선택)</label>
                <textarea
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  rows={3}
                  placeholder="간단한 자기소개와 지원 이유를 작성해주세요."
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                />
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <button
                onClick={() => sendRequest.mutate({ teamId: requestModal.teamId })}
                disabled={sendRequest.isPending}
                className="flex-1 bg-primary-600 text-white py-2 rounded-lg text-sm hover:bg-primary-700 disabled:opacity-50"
              >
                {sendRequest.isPending ? '전송 중...' : '요청 보내기'}
              </button>
              <button
                onClick={() => { setRequestModal(null); setMessage(''); setPart('') }}
                className="flex-1 border border-gray-300 text-gray-600 py-2 rounded-lg text-sm hover:bg-gray-50"
              >
                취소
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
