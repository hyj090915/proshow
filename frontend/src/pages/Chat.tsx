import { useState, useRef, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { messagesApi, type MessageResponse, type ConversationResponse } from '../api/messages'
import { useMe } from '../hooks/useAuth'

export default function Chat() {
  const { id } = useParams<{ id: string }>()
  const convId = Number(id)
  const { data: me } = useMe()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  const { data: conversations } = useQuery<ConversationResponse[]>({
    queryKey: ['conversations'],
    queryFn: () => messagesApi.getConversations().then(r => r.data),
    enabled: !!me,
  })
  const conv = conversations?.find(c => c.id === convId)

  const { data: messages, isLoading } = useQuery<MessageResponse[]>({
    queryKey: ['messages', convId],
    queryFn: () => messagesApi.getMessages(convId).then(r => r.data),
    enabled: !!me && !!convId,
    refetchInterval: 3000, // 3초마다 폴링
  })

  const sendMutation = useMutation({
    mutationFn: (content: string) => messagesApi.sendMessage(convId, content),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages', convId] })
      queryClient.invalidateQueries({ queryKey: ['conversations'] })
      setInput('')
    },
  })

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || sendMutation.isPending) return
    sendMutation.mutate(input.trim())
  }

  if (!me) return (
    <div className="text-center py-16 text-gray-400">
      <button onClick={() => navigate('/login')} className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm">로그인</button>
    </div>
  )

  function formatTime(dateStr: string) {
    const d = new Date(dateStr)
    return d.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
  }

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' })
  }

  // 날짜 구분선 표시용
  let lastDate = ''

  return (
    <div className="max-w-2xl mx-auto flex flex-col h-[calc(100vh-64px-2rem)]">
      {/* 헤더 */}
      <div className="bg-white rounded-t-2xl border border-gray-100 shadow-sm px-4 py-3 flex items-center gap-3">
        <button onClick={() => navigate('/conversations')} className="text-gray-400 hover:text-gray-600 text-lg">←</button>
        {conv ? (
          <>
            <div className="w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center text-sm font-bold text-primary-700 overflow-hidden flex-shrink-0">
              {conv.otherUser.profileImageUrl
                ? <img src={conv.otherUser.profileImageUrl} alt={conv.otherUser.nickname} className="w-full h-full object-cover" />
                : conv.otherUser.nickname[0]
              }
            </div>
            <Link to={`/profile/${conv.otherUser.id}`} className="font-semibold text-gray-900 hover:text-primary-600">
              {conv.otherUser.nickname}
            </Link>
          </>
        ) : (
          <span className="font-semibold text-gray-400">대화</span>
        )}
      </div>

      {/* 메시지 영역 */}
      <div className="flex-1 overflow-y-auto bg-gray-50 border-x border-gray-100 px-4 py-4 space-y-1">
        {isLoading && (
          <div className="flex justify-center py-8">
            <div className="animate-spin w-6 h-6 border-4 border-primary-600 border-t-transparent rounded-full" />
          </div>
        )}
        {messages?.map((msg) => {
          const isMine = msg.senderId === me.id
          const msgDate = formatDate(msg.createdAt)
          const showDate = msgDate !== lastDate
          lastDate = msgDate

          return (
            <div key={msg.id}>
              {showDate && (
                <div className="flex items-center gap-2 my-4">
                  <div className="flex-1 h-px bg-gray-200" />
                  <span className="text-xs text-gray-400">{msgDate}</span>
                  <div className="flex-1 h-px bg-gray-200" />
                </div>
              )}
              <div className={`flex ${isMine ? 'justify-end' : 'justify-start'} mb-1`}>
                <div className={`flex items-end gap-1 max-w-[70%] ${isMine ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div
                    className={`px-4 py-2 rounded-2xl text-sm leading-relaxed ${
                      isMine
                        ? 'bg-primary-600 text-white rounded-br-sm'
                        : 'bg-white text-gray-800 border border-gray-100 rounded-bl-sm shadow-sm'
                    }`}
                  >
                    {msg.content}
                  </div>
                  <span className="text-xs text-gray-400 flex-shrink-0 mb-0.5">{formatTime(msg.createdAt)}</span>
                </div>
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      {/* 입력창 */}
      <form
        onSubmit={handleSend}
        className="bg-white rounded-b-2xl border border-t-0 border-gray-100 shadow-sm px-4 py-3 flex gap-2"
      >
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="메시지를 입력하세요..."
          className="flex-1 border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(e) } }}
        />
        <button
          type="submit"
          disabled={!input.trim() || sendMutation.isPending}
          className="px-4 py-2 bg-primary-600 text-white rounded-xl text-sm hover:bg-primary-700 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          전송
        </button>
      </form>
    </div>
  )
}
