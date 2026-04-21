import { useState, useRef, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { workspaceApi, type WsTask, type WsDoc } from '../api/workspace'
import { usersApi } from '../api/users'
import { useMe } from '../hooks/useAuth'
import Modal from '../components/common/Modal'
import TechStackSelector from '../components/common/TechStackSelector'

type Tab = 'chat' | 'kanban' | 'docs' | 'members'

export default function WorkspaceDetail() {
  const { id } = useParams<{ id: string }>()
  const wsId = Number(id)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { data: me } = useMe()
  const [activeTab, setActiveTab] = useState<Tab>('chat')

  // 채팅 상태
  const [chatInput, setChatInput] = useState('')
  const chatBottomRef = useRef<HTMLDivElement>(null)

  // 칸반 상태
  const [showTaskModal, setShowTaskModal] = useState(false)
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [newTaskDesc, setNewTaskDesc] = useState('')
  const [newTaskAssigneeId, setNewTaskAssigneeId] = useState<number | undefined>()

  // 기획 문서 상태
  const [selectedDocId, setSelectedDocId] = useState<number | null>(null)
  const [docEditTitle, setDocEditTitle] = useState('')
  const [docEditContent, setDocEditContent] = useState('')
  const [docSaved, setDocSaved] = useState(true)
  const [showNewDocModal, setShowNewDocModal] = useState(false)
  const [newDocTitle, setNewDocTitle] = useState('')

  // 공개 모달
  const [showPublishModal, setShowPublishModal] = useState(false)
  const [publishTitle, setPublishTitle] = useState('')
  const [publishDesc, setPublishDesc] = useState('')
  const [publishTechStacks, setPublishTechStacks] = useState<string[]>([])

  // 멤버 초대
  const [showInviteModal, setShowInviteModal] = useState(false)
  const [inviteQuery, setInviteQuery] = useState('')
  const [inviteSearched, setInviteSearched] = useState(false)

  // 워크스페이스 상세
  const { data: workspace } = useQuery({
    queryKey: ['workspace', wsId],
    queryFn: () => workspaceApi.getWorkspace(wsId).then(r => r.data),
    enabled: !!me && !!wsId,
  })

  // 채팅 메시지 (3초 폴링)
  const { data: messages } = useQuery({
    queryKey: ['ws-chat', wsId],
    queryFn: () => workspaceApi.getChatMessages(wsId).then(r => r.data),
    enabled: !!me && !!wsId && activeTab === 'chat',
    refetchInterval: 3000,
  })

  // 칸반 태스크
  const { data: tasks } = useQuery({
    queryKey: ['ws-tasks', wsId],
    queryFn: () => workspaceApi.getTasks(wsId).then(r => r.data),
    enabled: !!me && !!wsId && activeTab === 'kanban',
  })

  // 기획 문서 목록
  const { data: docs } = useQuery({
    queryKey: ['ws-docs', wsId],
    queryFn: () => workspaceApi.getDocs(wsId).then(r => r.data),
    enabled: !!me && !!wsId && activeTab === 'docs',
  })

  // 선택된 문서 상세
  const { data: selectedDoc } = useQuery({
    queryKey: ['ws-doc', wsId, selectedDocId],
    queryFn: () => workspaceApi.getDoc(wsId, selectedDocId!).then(r => r.data),
    enabled: !!selectedDocId,
  })

  useEffect(() => {
    if (selectedDoc) {
      setDocEditTitle(selectedDoc.title)
      setDocEditContent(selectedDoc.content || '')
      setDocSaved(true)
    }
  }, [selectedDoc])

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    if (workspace) {
      setPublishTitle(workspace.title)
      setPublishDesc(workspace.description || '')
    }
  }, [workspace])

  const isAdmin = me?.role === 'ADMIN' || me?.role === 'SUPER_ADMIN'
  const isLeader = workspace?.members.some(m => m.userId === me?.id && m.role === 'LEADER')
  const canManageWorkspace = isLeader || isAdmin

  // 채팅 전송
  const sendChatMutation = useMutation({
    mutationFn: (content: string) => workspaceApi.sendChatMessage(wsId, content),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ws-chat', wsId] })
      setChatInput('')
    },
  })

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault()
    if (!chatInput.trim() || sendChatMutation.isPending) return
    sendChatMutation.mutate(chatInput.trim())
  }

  // 태스크 생성
  const createTaskMutation = useMutation({
    mutationFn: () => workspaceApi.createTask(wsId, {
      title: newTaskTitle,
      description: newTaskDesc || undefined,
      assigneeId: newTaskAssigneeId,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ws-tasks', wsId] })
      setShowTaskModal(false)
      setNewTaskTitle('')
      setNewTaskDesc('')
      setNewTaskAssigneeId(undefined)
    },
  })

  // 태스크 상태 변경
  const updateTaskMutation = useMutation({
    mutationFn: ({ taskId, status }: { taskId: number; status: string }) =>
      workspaceApi.updateTask(wsId, taskId, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ws-tasks', wsId] }),
  })

  // 태스크 삭제
  const deleteTaskMutation = useMutation({
    mutationFn: (taskId: number) => workspaceApi.deleteTask(wsId, taskId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ws-tasks', wsId] }),
  })

  // 문서 생성
  const createDocMutation = useMutation({
    mutationFn: () => workspaceApi.createDoc(wsId, { title: newDocTitle }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['ws-docs', wsId] })
      setShowNewDocModal(false)
      setNewDocTitle('')
      setSelectedDocId(res.data.id)
    },
  })

  // 문서 저장
  const saveDocMutation = useMutation({
    mutationFn: () => workspaceApi.updateDoc(wsId, selectedDocId!, {
      title: docEditTitle,
      content: docEditContent,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ws-docs', wsId] })
      queryClient.invalidateQueries({ queryKey: ['ws-doc', wsId, selectedDocId] })
      setDocSaved(true)
    },
  })

  // 문서 삭제
  const deleteDocMutation = useMutation({
    mutationFn: (docId: number) => workspaceApi.deleteDoc(wsId, docId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ws-docs', wsId] })
      setSelectedDocId(null)
    },
  })

  // 유저 검색
  const { data: searchResults, refetch: refetchSearch, isFetching: searching } = useQuery({
    queryKey: ['user-search', inviteQuery],
    queryFn: () => usersApi.searchUsers(inviteQuery).then(r => r.data),
    enabled: false,
  })

  // 멤버 초대
  const addMemberMutation = useMutation({
    mutationFn: (userId: number) => workspaceApi.addMember(wsId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspace', wsId] })
    },
    onError: (e: any) => alert(e.response?.data?.message || '이미 멤버이거나 초대 실패'),
  })

  // 멤버 퇴장
  const removeMemberMutation = useMutation({
    mutationFn: (userId: number) => workspaceApi.removeMember(wsId, userId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['workspace', wsId] }),
    onError: (e: any) => alert(e.response?.data?.message || '퇴장 처리 실패'),
  })

  // 프로젝트 공개
  const publishMutation = useMutation({
    mutationFn: () => workspaceApi.publish(wsId, {
      title: publishTitle,
      description: publishDesc,
      techStacks: publishTechStacks,
    }),
    onSuccess: (res) => {
      setShowPublishModal(false)
      queryClient.invalidateQueries({ queryKey: ['workspace', wsId] })
      navigate(`/projects/${res.data.id}`)
    },
    onError: (e: any) => alert(e.response?.data?.message || '공개에 실패했습니다.'),
  })

  if (!me) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500 mb-4">로그인이 필요합니다.</p>
        <button onClick={() => navigate('/login')} className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm">로그인</button>
      </div>
    )
  }

  if (!workspace) {
    return (
      <div className="flex justify-center py-16">
        <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" />
      </div>
    )
  }

  const tabs: { key: Tab; label: string }[] = [
    { key: 'chat', label: '채팅' },
    { key: 'kanban', label: '칸반' },
    { key: 'docs', label: '기획' },
    { key: 'members', label: '멤버' },
  ]

  const taskColumns: { status: WsTask['status']; label: string; color: string }[] = [
    { status: 'TODO', label: '할 일', color: 'bg-gray-100' },
    { status: 'IN_PROGRESS', label: '진행 중', color: 'bg-blue-50' },
    { status: 'DONE', label: '완료', color: 'bg-green-50' },
  ]

  const nextStatus = (s: WsTask['status']): WsTask['status'] => {
    if (s === 'TODO') return 'IN_PROGRESS'
    if (s === 'IN_PROGRESS') return 'DONE'
    return 'TODO'
  }

  const nextStatusLabel = (s: WsTask['status']) => {
    if (s === 'TODO') return '시작하기'
    if (s === 'IN_PROGRESS') return '완료하기'
    return '다시 시작'
  }

  function formatTime(dateStr: string) {
    const d = new Date(dateStr)
    return d.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
  }

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' })
  }

  let lastDate = ''

  return (
    <div className="max-w-6xl mx-auto">
      {/* 헤더 */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-4">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-bold text-gray-900">{workspace.title}</h1>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                workspace.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-purple-100 text-purple-700'
              }`}>
                {workspace.status === 'ACTIVE' ? '진행 중' : '공개됨'}
              </span>
            </div>
            {workspace.description && (
              <p className="text-gray-500 text-sm">{workspace.description}</p>
            )}
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {isAdmin && !isLeader && (
              <span className="px-2.5 py-1 bg-red-100 text-red-700 rounded-lg text-xs font-medium">
                관리자
              </span>
            )}
            {isLeader && workspace.status === 'ACTIVE' && (
              <button
                onClick={() => setShowPublishModal(true)}
                className="px-5 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-medium hover:bg-primary-700"
              >
                프로젝트 공개하기
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 탭 + 컨텐츠 */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {/* 탭 헤더 */}
        <div className="flex border-b border-gray-100">
          {tabs.map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 py-4 text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? 'text-primary-600 border-b-2 border-primary-600 bg-primary-50/30'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* 채팅 탭 */}
        {activeTab === 'chat' && (
          <div className="flex flex-col h-[calc(100vh-280px)]">
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1 bg-gray-50">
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
                      <div className={`flex items-end gap-2 max-w-[70%] ${isMine ? 'flex-row-reverse' : 'flex-row'}`}>
                        {!isMine && (
                          <div className="w-7 h-7 rounded-full bg-primary-100 flex items-center justify-center text-xs font-bold text-primary-700 flex-shrink-0 overflow-hidden">
                            {msg.senderProfileImageUrl
                              ? <img src={msg.senderProfileImageUrl} alt={msg.senderNickname} className="w-full h-full object-cover" />
                              : msg.senderNickname[0]
                            }
                          </div>
                        )}
                        <div>
                          {!isMine && (
                            <p className="text-xs text-gray-500 mb-0.5 ml-1">{msg.senderNickname}</p>
                          )}
                          <div className={`flex items-end gap-1 ${isMine ? 'flex-row-reverse' : 'flex-row'}`}>
                            <div className={`px-4 py-2 rounded-2xl text-sm leading-relaxed ${
                              isMine
                                ? 'bg-primary-600 text-white rounded-br-sm'
                                : 'bg-white text-gray-800 border border-gray-100 rounded-bl-sm shadow-sm'
                            }`}>
                              {msg.content}
                            </div>
                            <span className="text-xs text-gray-400 flex-shrink-0 mb-0.5">{formatTime(msg.createdAt)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
              <div ref={chatBottomRef} />
            </div>
            <form onSubmit={handleSendChat} className="px-4 py-3 border-t border-gray-100 flex gap-2">
              <input
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                placeholder="메시지를 입력하세요..."
                className="flex-1 border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <button
                type="submit"
                disabled={!chatInput.trim() || sendChatMutation.isPending}
                className="px-4 py-2 bg-primary-600 text-white rounded-xl text-sm hover:bg-primary-700 disabled:opacity-40"
              >
                전송
              </button>
            </form>
          </div>
        )}

        {/* 칸반 탭 */}
        {activeTab === 'kanban' && (
          <div className="p-6">
            <div className="flex justify-end mb-4">
              <button
                onClick={() => setShowTaskModal(true)}
                className="px-4 py-2 bg-primary-600 text-white rounded-xl text-sm hover:bg-primary-700"
              >
                + 태스크 추가
              </button>
            </div>
            <div className="grid grid-cols-3 gap-4">
              {taskColumns.map(col => (
                <div key={col.status} className={`${col.color} rounded-xl p-4`}>
                  <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                    {col.label}
                    <span className="bg-white text-gray-500 text-xs rounded-full px-2 py-0.5">
                      {tasks?.filter(t => t.status === col.status).length || 0}
                    </span>
                  </h3>
                  <div className="space-y-2">
                    {tasks?.filter(t => t.status === col.status).map(task => {
                      const canManage = canManageWorkspace || task.assigneeId === me?.id
                      return (
                      <div key={task.id} className="bg-white rounded-xl p-3 shadow-sm border border-gray-100">
                        <p className="text-sm font-medium text-gray-800 mb-1">{task.title}</p>
                        {task.description && (
                          <p className="text-xs text-gray-500 mb-2 line-clamp-2">{task.description}</p>
                        )}
                        {task.assigneeNickname && (
                          <p className="text-xs text-primary-600 mb-2">@{task.assigneeNickname}</p>
                        )}
                        {canManage && (
                          <div className="flex items-center justify-between gap-1">
                            <button
                              onClick={() => updateTaskMutation.mutate({ taskId: task.id, status: nextStatus(task.status) })}
                              className="text-xs text-primary-600 hover:text-primary-700 font-medium"
                            >
                              {nextStatusLabel(task.status)}
                            </button>
                            <button
                              onClick={() => { if (confirm('삭제하시겠습니까?')) deleteTaskMutation.mutate(task.id) }}
                              className="text-xs text-red-400 hover:text-red-600"
                            >
                              삭제
                            </button>
                          </div>
                        )}
                      </div>
                      )
                    })}
                    {tasks?.filter(t => t.status === col.status).length === 0 && (
                      <p className="text-xs text-gray-400 text-center py-4">없음</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 기획 탭 */}
        {activeTab === 'docs' && (
          <div className="flex h-[calc(100vh-280px)]">
            {/* 문서 목록 사이드바 */}
            <div className="w-56 border-r border-gray-100 flex flex-col">
              <div className="p-3 border-b border-gray-100">
                <button
                  onClick={() => setShowNewDocModal(true)}
                  className="w-full px-3 py-2 bg-primary-600 text-white rounded-lg text-xs font-medium hover:bg-primary-700"
                >
                  + 새 문서
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-2 space-y-1">
                {docs?.map(doc => (
                  <button
                    key={doc.id}
                    onClick={() => setSelectedDocId(doc.id)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                      selectedDocId === doc.id
                        ? 'bg-primary-50 text-primary-700 font-medium'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <p className="truncate">{doc.title}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{doc.authorNickname}</p>
                  </button>
                ))}
                {docs?.length === 0 && (
                  <p className="text-xs text-gray-400 text-center py-6">문서가 없습니다</p>
                )}
              </div>
            </div>

            {/* 문서 에디터 */}
            <div className="flex-1 flex flex-col">
              {selectedDocId ? (
                <>
                  {(() => {
                    const canEditDoc = canManageWorkspace || selectedDoc?.authorId === me?.id
                    return (
                      <>
                        <div className="px-6 py-3 border-b border-gray-100 flex items-center justify-between">
                          <input
                            value={docEditTitle}
                            onChange={e => { if (canEditDoc) { setDocEditTitle(e.target.value); setDocSaved(false) } }}
                            readOnly={!canEditDoc}
                            className={`text-lg font-semibold text-gray-900 bg-transparent border-none outline-none flex-1 ${!canEditDoc ? 'cursor-default' : ''}`}
                            placeholder="문서 제목"
                          />
                          <div className="flex items-center gap-3">
                            {canEditDoc && !docSaved && (
                              <span className="text-xs text-orange-400">저장되지 않음</span>
                            )}
                            {canEditDoc && (
                              <>
                                <button
                                  onClick={() => saveDocMutation.mutate()}
                                  disabled={saveDocMutation.isPending}
                                  className="px-3 py-1.5 bg-primary-600 text-white rounded-lg text-xs hover:bg-primary-700 disabled:opacity-50"
                                >
                                  {saveDocMutation.isPending ? '저장 중...' : '저장'}
                                </button>
                                <button
                                  onClick={() => { if (confirm('문서를 삭제하시겠습니까?')) deleteDocMutation.mutate(selectedDocId) }}
                                  className="px-3 py-1.5 text-red-500 hover:text-red-700 text-xs"
                                >
                                  삭제
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                        <textarea
                          value={docEditContent}
                          onChange={e => { if (canEditDoc) { setDocEditContent(e.target.value); setDocSaved(false) } }}
                          readOnly={!canEditDoc}
                          placeholder={canEditDoc ? '내용을 입력하세요...' : '읽기 전용'}
                          className={`flex-1 resize-none px-6 py-4 text-sm text-gray-700 leading-relaxed focus:outline-none ${!canEditDoc ? 'bg-gray-50 cursor-default' : ''}`}
                        />
                      </>
                    )
                  })()}
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center">
                  <p className="text-gray-400 text-sm">문서를 선택하거나 새 문서를 만드세요.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 멤버 탭 */}
        {activeTab === 'members' && (
          <div className="p-6">
            {isLeader && (
              <div className="flex justify-end mb-4">
                <button
                  onClick={() => { setShowInviteModal(true); setInviteQuery(''); setInviteSearched(false) }}
                  className="px-4 py-2 bg-primary-600 text-white rounded-xl text-sm hover:bg-primary-700"
                >
                  + 팀원 초대
                </button>
              </div>
            )}
            <div className="space-y-3">
              {workspace.members.map(member => (
                <div
                  key={member.userId}
                  className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 hover:border-primary-200 hover:bg-primary-50/30 transition-all"
                >
                  <Link to={`/profile/${member.userId}`} className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-sm font-bold text-primary-700 flex-shrink-0 overflow-hidden">
                      {member.profileImageUrl
                        ? <img src={member.profileImageUrl} alt={member.nickname} className="w-full h-full object-cover" />
                        : member.nickname[0]
                      }
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-gray-900">{member.nickname}</p>
                      <p className="text-sm text-gray-400">{member.email}</p>
                    </div>
                  </Link>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium flex-shrink-0 ${
                    member.role === 'LEADER' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {member.role === 'LEADER' ? '👑 리더' : '멤버'}
                  </span>
                  {isLeader && member.role !== 'LEADER' && (
                    <button
                      onClick={() => { if (confirm(`${member.nickname}을 팀에서 퇴장시키겠습니까?`)) removeMemberMutation.mutate(member.userId) }}
                      disabled={removeMemberMutation.isPending}
                      className="px-2.5 py-1 text-xs text-red-500 border border-red-200 rounded-lg hover:bg-red-50 flex-shrink-0 disabled:opacity-50"
                    >
                      퇴장
                    </button>
                  )}
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-400 text-center mt-4">총 {workspace.members.length}명</p>
          </div>
        )}
      </div>

      {/* 태스크 추가 모달 */}
      <Modal isOpen={showTaskModal} onClose={() => setShowTaskModal(false)} title="태스크 추가">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">제목 *</label>
            <input
              value={newTaskTitle}
              onChange={e => setNewTaskTitle(e.target.value)}
              placeholder="태스크 제목"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">설명</label>
            <textarea
              value={newTaskDesc}
              onChange={e => setNewTaskDesc(e.target.value)}
              rows={3}
              placeholder="태스크 설명 (선택)"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">담당자</label>
            <select
              value={newTaskAssigneeId || ''}
              onChange={e => setNewTaskAssigneeId(e.target.value ? Number(e.target.value) : undefined)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">담당자 없음</option>
              {workspace.members.map(m => (
                <option key={m.userId} value={m.userId}>{m.nickname}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setShowTaskModal(false)} className="flex-1 border border-gray-300 text-gray-600 py-2.5 rounded-lg text-sm">
              취소
            </button>
            <button
              onClick={() => createTaskMutation.mutate()}
              disabled={!newTaskTitle.trim() || createTaskMutation.isPending}
              className="flex-1 bg-primary-600 text-white py-2.5 rounded-lg text-sm hover:bg-primary-700 disabled:opacity-50"
            >
              {createTaskMutation.isPending ? '추가 중...' : '추가'}
            </button>
          </div>
        </div>
      </Modal>

      {/* 새 문서 모달 */}
      <Modal isOpen={showNewDocModal} onClose={() => setShowNewDocModal(false)} title="새 문서 만들기">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">문서 제목 *</label>
            <input
              value={newDocTitle}
              onChange={e => setNewDocTitle(e.target.value)}
              placeholder="문서 제목을 입력하세요"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              onKeyDown={e => { if (e.key === 'Enter' && newDocTitle.trim()) createDocMutation.mutate() }}
            />
          </div>
          <div className="flex gap-3">
            <button onClick={() => setShowNewDocModal(false)} className="flex-1 border border-gray-300 text-gray-600 py-2.5 rounded-lg text-sm">
              취소
            </button>
            <button
              onClick={() => createDocMutation.mutate()}
              disabled={!newDocTitle.trim() || createDocMutation.isPending}
              className="flex-1 bg-primary-600 text-white py-2.5 rounded-lg text-sm hover:bg-primary-700 disabled:opacity-50"
            >
              {createDocMutation.isPending ? '생성 중...' : '만들기'}
            </button>
          </div>
        </div>
      </Modal>

      {/* 프로젝트 공개 모달 */}
      <Modal isOpen={showPublishModal} onClose={() => setShowPublishModal(false)} title="프로젝트 공개하기">
        <div className="max-h-[65vh] overflow-y-auto pr-1 space-y-4">
          <p className="text-sm text-gray-500">공개 프로젝트 정보를 입력하세요. 팀원들이 자동으로 팀원으로 등록됩니다.</p>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">프로젝트 제목 *</label>
            <input
              value={publishTitle}
              onChange={e => setPublishTitle(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">설명 *</label>
            <textarea
              value={publishDesc}
              onChange={e => setPublishDesc(e.target.value)}
              rows={4}
              placeholder="프로젝트 소개를 입력하세요"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">기술 스택</label>
            <TechStackSelector value={publishTechStacks} onChange={setPublishTechStacks} />
          </div>
        </div>
        <div className="flex gap-3 mt-4 pt-3 border-t border-gray-100">
          <button onClick={() => setShowPublishModal(false)} className="flex-1 border border-gray-300 text-gray-600 py-2.5 rounded-lg text-sm">
            취소
          </button>
          <button
            onClick={() => publishMutation.mutate()}
            disabled={!publishTitle.trim() || !publishDesc.trim() || publishMutation.isPending}
            className="flex-1 bg-primary-600 text-white py-2.5 rounded-lg text-sm hover:bg-primary-700 disabled:opacity-50"
          >
            {publishMutation.isPending ? '공개 중...' : '공개하기'}
          </button>
        </div>
      </Modal>

      {/* 팀원 초대 모달 */}
      <Modal isOpen={showInviteModal} onClose={() => setShowInviteModal(false)} title="팀원 초대">
        <div className="space-y-4">
          <div className="flex gap-2">
            <input
              value={inviteQuery}
              onChange={e => setInviteQuery(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && inviteQuery.trim()) { setInviteSearched(true); refetchSearch() } }}
              placeholder="닉네임 또는 이메일로 검색"
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <button
              onClick={() => { setInviteSearched(true); refetchSearch() }}
              disabled={!inviteQuery.trim() || searching}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700 disabled:opacity-50"
            >
              {searching ? '검색 중...' : '검색'}
            </button>
          </div>

          {inviteSearched && (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {!searchResults?.length && !searching && (
                <p className="text-center text-sm text-gray-400 py-4">검색 결과가 없습니다.</p>
              )}
              {searchResults?.map(user => {
                const alreadyMember = workspace?.members.some(m => m.userId === user.id)
                return (
                  <div key={user.id} className="flex items-center gap-3 p-3 rounded-xl border border-gray-100">
                    <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-sm font-bold text-primary-700 flex-shrink-0 overflow-hidden">
                      {user.profileImageUrl
                        ? <img src={user.profileImageUrl} className="w-full h-full object-cover" alt="" />
                        : user.nickname[0]
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">{user.nickname}</p>
                      <p className="text-xs text-gray-400">{user.email}</p>
                    </div>
                    {alreadyMember ? (
                      <span className="text-xs text-gray-400 flex-shrink-0">이미 멤버</span>
                    ) : (
                      <button
                        onClick={() => addMemberMutation.mutate(user.id)}
                        disabled={addMemberMutation.isPending}
                        className="px-3 py-1 text-xs bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 flex-shrink-0"
                      >
                        초대
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          )}

          <button onClick={() => setShowInviteModal(false)} className="w-full border border-gray-300 text-gray-600 py-2 rounded-lg text-sm">
            닫기
          </button>
        </div>
      </Modal>
    </div>
  )
}

