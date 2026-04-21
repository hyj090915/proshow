import { useNavigate, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { workspaceApi, type WorkspaceSummary } from '../api/workspace'
import { useMe } from '../hooks/useAuth'

export default function WorkspaceList() {
  const { data: me } = useMe()
  const navigate = useNavigate()

  const isAdmin = me?.role === 'ADMIN' || me?.role === 'SUPER_ADMIN'

  const { data: workspaces, isLoading } = useQuery<WorkspaceSummary[]>({
    queryKey: ['workspaces', isAdmin],
    queryFn: () => workspaceApi.getMyWorkspaces().then(r => r.data),
    enabled: !!me,
  })

  if (!me) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500 mb-4">로그인이 필요합니다.</p>
        <button onClick={() => navigate('/login')} className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm">
          로그인
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900">팀 프로젝트</h1>
          {isAdmin && (
            <span className="px-2.5 py-0.5 bg-red-100 text-red-700 rounded-full text-xs font-medium">
              관리자 — 전체 보기
            </span>
          )}
        </div>
        <Link to="/recruit" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
          팀 빌딩 게시판 →
        </Link>
      </div>

      {isLoading && (
        <div className="flex justify-center py-16">
          <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" />
        </div>
      )}

      {!isLoading && workspaces?.length === 0 && (
        <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
          <p className="text-gray-400 mb-2">
            {isAdmin ? '아직 생성된 팀 프로젝트가 없습니다.' : '참여 중인 팀 프로젝트가 없습니다.'}
          </p>
          {!isAdmin && (
            <>
              <p className="text-sm text-gray-400 mb-6">팀 빌딩 게시판에서 팀을 찾아보세요!</p>
              <Link to="/recruit" className="px-5 py-2.5 bg-primary-600 text-white rounded-xl text-sm hover:bg-primary-700">
                팀 빌딩 보러가기
              </Link>
            </>
          )}
        </div>
      )}

      <div className="grid gap-4">
        {workspaces?.map(ws => (
          <Link
            key={ws.id}
            to={`/workspace/${ws.id}`}
            className="block bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:border-primary-200 hover:shadow-md transition-all"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <h2 className="text-lg font-semibold text-gray-900 truncate">{ws.title}</h2>
                  <span className={`flex-shrink-0 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    ws.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-purple-100 text-purple-700'
                  }`}>
                    {ws.status === 'ACTIVE' ? '진행 중' : '공개됨'}
                  </span>
                  {ws.sourceType === 'COMPETITION' && (
                    <span className="flex-shrink-0 px-2 py-0.5 bg-purple-50 text-purple-600 border border-purple-200 rounded-full text-xs">
                      🏆 대회
                    </span>
                  )}
                </div>
                {ws.sourceTitle && (
                  <p className="text-xs text-gray-400 mb-1">
                    {ws.sourceType === 'COMPETITION' ? '대회: ' : '모집: '}{ws.sourceTitle}
                  </p>
                )}
                {ws.description && (
                  <p className="text-sm text-gray-500 truncate">{ws.description}</p>
                )}
              </div>
              <div className="flex-shrink-0 ml-4 text-right">
                <p className="text-sm text-gray-500">
                  <span className="font-medium text-gray-700">{ws.memberCount}</span>명
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {new Date(ws.createdAt).toLocaleDateString('ko-KR')}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
