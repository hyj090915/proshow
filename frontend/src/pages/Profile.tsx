import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { usersApi } from '../api/users'
import { messagesApi } from '../api/messages'
import { useMe } from '../hooks/useAuth'
import Badge from '../components/common/Badge'
import type { User, ProjectSummary } from '../types'

export default function Profile() {
  const { id } = useParams<{ id: string }>()
  const { data: me } = useMe()
  const navigate = useNavigate()

  const { data: user, isLoading } = useQuery<User>({
    queryKey: ['user', id],
    queryFn: () => usersApi.getProfile(Number(id)).then(r => r.data),
    enabled: !!id,
  })

  const { data: projects } = useQuery<ProjectSummary[]>({
    queryKey: ['userProjects', id],
    queryFn: () => usersApi.getUserProjects(Number(id)).then(r => r.data),
    enabled: !!id,
  })

  const startChatMutation = useMutation({
    mutationFn: () => messagesApi.getOrCreate(user!.id),
    onSuccess: (res) => navigate(`/chat/${res.data.id}`),
  })

  if (isLoading) return <div className="flex justify-center py-16"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" /></div>
  if (!user) return <div className="text-center py-16 text-gray-400">유저를 찾을 수 없습니다.</div>

  const isMe = me?.id === user.id

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
        <div className="flex items-start gap-6 mb-6">
          <div className="w-20 h-20 rounded-full bg-primary-100 flex items-center justify-center text-3xl font-bold text-primary-700 flex-shrink-0 overflow-hidden">
            {user.profileImageUrl ? (
              <img src={user.profileImageUrl} alt={user.nickname} className="w-full h-full object-cover" />
            ) : (
              user.nickname[0]
            )}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <h1 className="text-2xl font-bold text-gray-900">{user.nickname}</h1>
              {(user.grade || user.classNum) && (
                <span className="text-sm text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                  {user.grade && `${user.grade}학년`}{user.grade && user.classNum && ' '}{user.classNum && `${user.classNum}반`}
                </span>
              )}
            </div>
            <p className="text-gray-400 text-sm mb-2">{user.email}</p>
            {user.bio && <p className="text-gray-600 text-sm">{user.bio}</p>}
          </div>
          <div>
            {isMe ? (
              <button
                onClick={() => navigate('/mypage')}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50"
              >
                내 프로필 수정
              </button>
            ) : me ? (
              <button
                onClick={() => startChatMutation.mutate()}
                disabled={startChatMutation.isPending}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700 disabled:opacity-50"
              >
                💬 대화하기
              </button>
            ) : null}
          </div>
        </div>

        {user.techStacks.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-3">기술 스택</h3>
            <div className="flex flex-wrap gap-2">
              {user.techStacks.map(ts => <Badge key={ts} variant="primary">{ts}</Badge>)}
            </div>
          </div>
        )}

        <p className="text-xs text-gray-400 mt-6">가입일: {new Date(user.createdAt).toLocaleDateString()}</p>
      </div>

      {projects && projects.length > 0 && (
        <div className="mt-6 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="font-semibold text-gray-800 mb-4">참여한 프로젝트</h2>
          <div className="space-y-2">
            {projects.map(p => (
              <Link
                key={p.id}
                to={`/projects/${p.id}`}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {p.thumbnailUrl ? (
                    <img src={p.thumbnailUrl} alt={p.title} className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center text-lg flex-shrink-0">🚀</div>
                  )}
                  <span className="font-medium text-gray-800 group-hover:text-primary-600 truncate">{p.title}</span>
                </div>
                <span className="text-xs text-gray-400 flex-shrink-0 ml-2">{p.type}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
