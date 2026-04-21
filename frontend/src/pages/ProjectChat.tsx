import { useState, useRef, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { projectsApi } from '../api/projects'
import { useMe } from '../hooks/useAuth'
import type { Project } from '../types'

interface ChatMessage {
  id: number
  senderId: number
  senderNickname: string
  senderProfileImageUrl?: string
  content: string
  createdAt: string
}

export default function ProjectChat() {
  const { id } = useParams<{ id: string }>()
  const projectId = Number(id)
  const { data: me } = useMe()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  const { data: project } = useQuery<Project>({
    queryKey: ['project', id],
    queryFn: () => projectsApi.getById(projectId).then(r => r.data),
    enabled: !!id,
  })

  const { data: messages } = useQuery<ChatMessage[]>({
    queryKey: ['projectChat', projectId],
    queryFn: () => projectsApi.getChatMessages(projectId).then(r => r.data),
    enabled: !!me && !!projectId,
    refetchInterval: 3000,
  })

  const sendMutation = useMutation({
    mutationFn: (content: string) => projectsApi.sendChatMessage(projectId, content),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projectChat', projectId] })
      setInput('')
    },
  })

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  if (!me) return (
    <div className="text-center py-16 text-gray-400">
      <button onClick={() => navigate('/login')} className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm">로그인</button>
    </div>
  )

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || sendMutation.isPending) return
    sendMutation.mutate(input.trim())
  }

  function formatTime(dateStr: string) {
    return new Date(dateStr).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
  }

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' })
  }

  let lastDate = ''

  return (
    <div className="max-w-2xl mx-auto flex flex-col h-[calc(100vh-64px-2rem)]">
      {/* 헤더 */}
      <div className="bg-white rounded-t-2xl border border-gray-100 shadow-sm px-4 py-3 flex items-center gap-3">
        <button onClick={() => navigate(`/projects/${projectId}`)} className="text-gray-400 hover:text-gray-600 text-lg">←</button>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-900 truncate">{project?.title ?? '프로젝트 채팅'}</p>
          <p className="text-xs text-gray-400">팀원 {project?.members.length ?? 0}명</p>
        </div>
        {/* 팀원 아바타 목록 */}
        <div className="flex -space-x-2">
          {project?.members.filter(m => m.userId).slice(0, 4).map(m => (
            <Link key={m.userId} to={`/profile/${m.userId}`}>
              <div className="w-7 h-7 rounded-full bg-primary-100 border-2 border-white flex items-center justify-center text-xs font-bold text-primary-700 overflow-hidden">
                {m.nickname[0]}
              </div>
            </Link>
          ))}
          {(project?.members.filter(m => m.userId).length ?? 0) > 4 && (
            <div className="w-7 h-7 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center text-xs text-gray-500">
              +{(project?.members.filter(m => m.userId).length ?? 0) - 4}
            </div>
          )}
        </div>
      </div>

      {/* 메시지 영역 */}
      <div className="flex-1 overflow-y-auto bg-gray-50 border-x border-gray-100 px-4 py-4 space-y-1">
        {!messages?.length && (
          <div className="text-center py-12 text-gray-400">
            <p className="text-3xl mb-2">💬</p>
            <p className="text-sm">첫 메시지를 보내보세요!</p>
          </div>
        )}
        {messages?.map(msg => {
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
              <div className={`flex gap-2 mb-1 ${isMine ? 'flex-row-reverse' : 'flex-row'}`}>
                {/* 상대방만 아바타 표시 */}
                {!isMine && (
                  <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-xs font-bold text-primary-700 flex-shrink-0 mt-1 overflow-hidden">
                    {msg.senderProfileImageUrl
                      ? <img src={msg.senderProfileImageUrl} alt={msg.senderNickname} className="w-full h-full object-cover" />
                      : msg.senderNickname[0]
                    }
                  </div>
                )}
                <div className={`flex flex-col max-w-[65%] ${isMine ? 'items-end' : 'items-start'}`}>
                  {!isMine && <span className="text-xs text-gray-500 mb-1 ml-1">{msg.senderNickname}</span>}
                  <div className="flex items-end gap-1">
                    {isMine && <span className="text-xs text-gray-400 mb-0.5">{formatTime(msg.createdAt)}</span>}
                    <div className={`px-4 py-2 rounded-2xl text-sm leading-relaxed ${
                      isMine
                        ? 'bg-primary-600 text-white rounded-br-sm'
                        : 'bg-white text-gray-800 border border-gray-100 rounded-bl-sm shadow-sm'
                    }`}>
                      {msg.content}
                    </div>
                    {!isMine && <span className="text-xs text-gray-400 mb-0.5">{formatTime(msg.createdAt)}</span>}
                  </div>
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
