import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { messagesApi, type ConversationResponse } from '../api/messages'
import { useMe } from '../hooks/useAuth'

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1) return '방금'
  if (m < 60) return `${m}분 전`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}시간 전`
  return `${Math.floor(h / 24)}일 전`
}

export default function Conversations() {
  const { data: me } = useMe()
  const navigate = useNavigate()

  const { data: conversations, isLoading } = useQuery<ConversationResponse[]>({
    queryKey: ['conversations'],
    queryFn: () => messagesApi.getConversations().then(r => r.data),
    enabled: !!me,
  })

  if (!me) return (
    <div className="text-center py-16 text-gray-400">
      <p className="mb-4">로그인이 필요합니다.</p>
      <button onClick={() => navigate('/login')} className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm">로그인</button>
    </div>
  )

  if (isLoading) return (
    <div className="flex justify-center py-16">
      <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" />
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">대화</h1>

      {!conversations || conversations.length === 0 ? (
        <div className="text-center py-16 text-gray-400 bg-white rounded-2xl border border-gray-100">
          <p className="text-4xl mb-3">💬</p>
          <p>아직 대화가 없습니다.</p>
          <p className="text-sm mt-1">다른 사용자 프로필에서 대화하기를 눌러보세요.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm divide-y divide-gray-100">
          {conversations.map(conv => (
            <button
              key={conv.id}
              onClick={() => navigate(`/chat/${conv.id}`)}
              className="w-full flex items-center gap-4 p-4 hover:bg-gray-50 transition text-left"
            >
              <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center text-lg font-bold text-primary-700 flex-shrink-0 overflow-hidden">
                {conv.otherUser.profileImageUrl
                  ? <img src={conv.otherUser.profileImageUrl} alt={conv.otherUser.nickname} className="w-full h-full object-cover" />
                  : conv.otherUser.nickname[0]
                }
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-0.5">
                  <span className="font-semibold text-gray-900">{conv.otherUser.nickname}</span>
                  <span className="text-xs text-gray-400 flex-shrink-0 ml-2">{timeAgo(conv.lastMessageAt)}</span>
                </div>
                <p className="text-sm text-gray-500 truncate">
                  {conv.lastMessage ?? '대화를 시작해보세요'}
                </p>
              </div>
              {conv.unreadCount > 0 && (
                <span className="w-5 h-5 rounded-full bg-primary-600 text-white text-xs flex items-center justify-center flex-shrink-0">
                  {conv.unreadCount > 9 ? '9+' : conv.unreadCount}
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
