import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '../api/admin'
import { useMe } from '../hooks/useAuth'

type Tab = 'dashboard' | 'users' | 'projects' | 'recruits' | 'conversations' | 'workspaces'

export default function Admin() {
  const { data: me } = useMe()

  if (!me) return <div className="text-center py-16 text-gray-400">로그인이 필요합니다.</div>
  if (me.role !== 'ADMIN' && me.role !== 'SUPER_ADMIN') return (
    <div className="text-center py-16">
      <p className="text-2xl mb-2">🚫</p>
      <p className="text-gray-500">관리자 전용 페이지입니다.</p>
    </div>
  )

  return <AdminContent meId={me.id} isSuperAdmin={me.role === 'SUPER_ADMIN'} />
}

function EditModal({ title, fields, onSave, onClose }: {
  title: string
  fields: { key: string; label: string; value: string; multiline?: boolean }[]
  onSave: (data: Record<string, string>) => void
  onClose: () => void
}) {
  const [values, setValues] = useState<Record<string, string>>(
    Object.fromEntries(fields.map(f => [f.key, f.value]))
  )
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-xl">
        <h3 className="font-bold text-lg mb-4">{title}</h3>
        <div className="space-y-3">
          {fields.map(f => (
            <div key={f.key}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{f.label}</label>
              {f.multiline ? (
                <textarea
                  value={values[f.key]}
                  onChange={e => setValues(v => ({ ...v, [f.key]: e.target.value }))}
                  rows={4}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                />
              ) : (
                <input
                  value={values[f.key]}
                  onChange={e => setValues(v => ({ ...v, [f.key]: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                />
              )}
            </div>
          ))}
        </div>
        <div className="flex gap-2 mt-5">
          <button onClick={onClose} className="flex-1 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">취소</button>
          <button onClick={() => onSave(values)} className="flex-1 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700">저장</button>
        </div>
      </div>
    </div>
  )
}

function AdminContent({ meId, isSuperAdmin }: { meId: number; isSuperAdmin: boolean }) {
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState<Tab>('dashboard')

  // 검색/페이지
  const [userKeyword, setUserKeyword] = useState('')
  const [projectKeyword, setProjectKeyword] = useState('')
  const [recruitKeyword, setRecruitKeyword] = useState('')
  const [convKeyword, setConvKeyword] = useState('')
  const [wsKeyword, setWsKeyword] = useState('')
  const [userPage, setUserPage] = useState(0)
  const [projectPage, setProjectPage] = useState(0)
  const [recruitPage, setRecruitPage] = useState(0)
  const [convPage, setConvPage] = useState(0)
  const [wsPage, setWsPage] = useState(0)

  // 수정 모달
  const [editingProject, setEditingProject] = useState<any>(null)
  const [editingRecruit, setEditingRecruit] = useState<any>(null)
  const [editingComment, setEditingComment] = useState<{ id: number; content: string } | null>(null)
  const [viewingConv, setViewingConv] = useState<number | null>(null)

  // 워크스페이스
  const [viewingWsId, setViewingWsId] = useState<number | null>(null)
  const [wsDetailTab, setWsDetailTab] = useState<'members' | 'tasks' | 'docs' | 'chat'>('members')
  const [editingWs, setEditingWs] = useState<any>(null)

  // 쿼리
  const { data: stats } = useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: () => adminApi.getStats().then(r => r.data),
    enabled: activeTab === 'dashboard',
  })
  const { data: usersData } = useQuery({
    queryKey: ['admin', 'users', userPage, userKeyword],
    queryFn: () => adminApi.getUsers(userPage, userKeyword || undefined).then(r => r.data),
    enabled: activeTab === 'users',
  })
  const { data: projectsData } = useQuery({
    queryKey: ['admin', 'projects', projectPage, projectKeyword],
    queryFn: () => adminApi.getProjects(projectPage, projectKeyword || undefined).then(r => r.data),
    enabled: activeTab === 'projects',
  })
  const { data: recruitsData } = useQuery({
    queryKey: ['admin', 'recruits', recruitPage, recruitKeyword],
    queryFn: () => adminApi.getRecruits(recruitPage, recruitKeyword || undefined).then(r => r.data),
    enabled: activeTab === 'recruits',
  })
  const { data: convsData } = useQuery({
    queryKey: ['admin', 'conversations', convPage, convKeyword],
    queryFn: () => adminApi.getConversations(convPage, convKeyword || undefined).then(r => r.data),
    enabled: activeTab === 'conversations',
  })
  const { data: convDetail } = useQuery({
    queryKey: ['admin', 'conversation', viewingConv],
    queryFn: () => adminApi.getConversationDetail(viewingConv!).then(r => r.data),
    enabled: viewingConv !== null,
  })
  const { data: wsData } = useQuery({
    queryKey: ['admin', 'workspaces', wsPage, wsKeyword],
    queryFn: () => adminApi.getWorkspaces(wsPage, wsKeyword || undefined).then(r => r.data),
    enabled: activeTab === 'workspaces',
  })
  const { data: wsDetail, refetch: refetchWsDetail } = useQuery({
    queryKey: ['admin', 'workspace', viewingWsId],
    queryFn: () => adminApi.getWorkspaceDetail(viewingWsId!).then(r => r.data),
    enabled: viewingWsId !== null,
  })

  // 뮤테이션
  const deleteUserMut = useMutation({
    mutationFn: (id: number) => adminApi.deleteUser(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'users'] }),
    onError: () => alert('삭제 실패 (관리자 계정은 삭제 불가)'),
  })
  const changeRoleMut = useMutation({
    mutationFn: ({ id, role }: { id: number; role: string }) => adminApi.changeUserRole(id, role),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'users'] }),
  })
  const updateProjectMut = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => adminApi.updateProject(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin', 'projects'] }); setEditingProject(null) },
  })
  const deleteProjectMut = useMutation({
    mutationFn: (id: number) => adminApi.deleteProject(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'projects'] }),
  })
  const updateRecruitMut = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => adminApi.updateRecruit(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin', 'recruits'] }); setEditingRecruit(null) },
  })
  const deleteRecruitMut = useMutation({
    mutationFn: (id: number) => adminApi.deleteRecruit(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'recruits'] }),
  })
  const closeRecruitMut = useMutation({
    mutationFn: (id: number) => adminApi.closeRecruit(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'recruits'] }),
  })
  const updateCommentMut = useMutation({
    mutationFn: ({ id, content }: { id: number; content: string }) => adminApi.updateComment(id, content),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin', 'conversation', viewingConv] }); setEditingComment(null) },
  })
  const deleteCommentMut = useMutation({
    mutationFn: (id: number) => adminApi.deleteComment(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'conversation', viewingConv] }),
  })
  const deleteConvMut = useMutation({
    mutationFn: (id: number) => adminApi.deleteConversation(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin', 'conversations'] }); setViewingConv(null) },
  })
  const updateWsMut = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => adminApi.updateWorkspace(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin', 'workspaces'] }); queryClient.invalidateQueries({ queryKey: ['admin', 'workspace', viewingWsId] }); setEditingWs(null) },
  })
  const deleteWsMut = useMutation({
    mutationFn: (id: number) => adminApi.deleteWorkspace(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin', 'workspaces'] }); setViewingWsId(null) },
  })
  const removeWsMemberMut = useMutation({
    mutationFn: ({ wsId, userId }: { wsId: number; userId: number }) => adminApi.removeWorkspaceMember(wsId, userId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'workspace', viewingWsId] }),
  })
  const deleteWsTaskMut = useMutation({
    mutationFn: ({ wsId, taskId }: { wsId: number; taskId: number }) => adminApi.deleteWorkspaceTask(wsId, taskId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'workspace', viewingWsId] }),
  })
  const deleteWsDocMut = useMutation({
    mutationFn: ({ wsId, docId }: { wsId: number; docId: number }) => adminApi.deleteWorkspaceDoc(wsId, docId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'workspace', viewingWsId] }),
  })
  const deleteWsChatMut = useMutation({
    mutationFn: ({ wsId, msgId }: { wsId: number; msgId: number }) => adminApi.deleteWorkspaceChatMessage(wsId, msgId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'workspace', viewingWsId] }),
  })

  const tabs = [
    { key: 'dashboard' as Tab, label: '📊 대시보드' },
    { key: 'users' as Tab, label: '👥 회원' },
    { key: 'projects' as Tab, label: '🚀 프로젝트' },
    { key: 'recruits' as Tab, label: '📋 모집글' },
    { key: 'conversations' as Tab, label: '✉️ 대화' },
    { key: 'workspaces' as Tab, label: '🏢 워크스페이스' },
  ]

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <span className="text-2xl">🛡️</span>
        <h1 className="text-2xl font-bold">관리자 페이지</h1>
        {isSuperAdmin && <span className="px-2 py-0.5 bg-purple-100 text-purple-600 text-xs rounded-full font-medium">최고관리자</span>}
      </div>

      <div className="flex gap-1 mb-6 bg-gray-100 rounded-xl p-1">
        {tabs.map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.key ? 'bg-white text-primary-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* 대시보드 */}
      {activeTab === 'dashboard' && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[
            { label: '전체 회원', value: stats?.totalUsers, icon: '👥' },
            { label: '전체 프로젝트', value: stats?.totalProjects, icon: '🚀' },
            { label: '전체 모집글', value: stats?.totalRecruits, icon: '📋' },
            { label: '전체 댓글', value: stats?.totalComments, icon: '💬' },
            { label: '전체 대화', value: stats?.totalConversations, icon: '✉️' },
            { label: '팀 워크스페이스', value: stats?.totalWorkspaces, icon: '🏢' },
          ].map(stat => (
            <div key={stat.label} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 text-center">
              <p className="text-3xl mb-2">{stat.icon}</p>
              <p className="text-3xl font-bold text-primary-600">{stat.value ?? '-'}</p>
              <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* 회원 관리 */}
      {activeTab === 'users' && (
        <div>
          <input value={userKeyword} onChange={e => { setUserKeyword(e.target.value); setUserPage(0) }}
            placeholder="이메일/닉네임 검색" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm mb-4" />
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['ID', '이메일', '닉네임', '역할', '학년/반', '가입일', '액션'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-gray-600 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {usersData?.content.map((user: any) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-400">#{user.id}</td>
                    <td className="px-4 py-3">
                      <Link to={`/profile/${user.id}`} className="text-primary-600 hover:underline">{user.email}</Link>
                    </td>
                    <td className="px-4 py-3 font-medium">{user.nickname}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        user.role === 'SUPER_ADMIN' ? 'bg-purple-100 text-purple-700'
                        : user.role === 'ADMIN' ? 'bg-blue-100 text-blue-600'
                        : 'bg-gray-100 text-gray-600'
                      }`}>{user.role}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{user.grade ? `${user.grade}학년 ${user.classNum}반` : '-'}</td>
                    <td className="px-4 py-3 text-gray-400">{new Date(user.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1 flex-wrap">
                        {/* 최고관리자만: 역할 변경 */}
                        {isSuperAdmin && user.id !== meId && user.role !== 'SUPER_ADMIN' && (
                          user.role === 'ADMIN' ? (
                            <button onClick={() => { if (confirm(`${user.nickname}의 관리자 권한을 해제?`)) changeRoleMut.mutate({ id: user.id, role: 'USER' }) }}
                              className="px-2 py-1 text-xs bg-gray-50 text-gray-600 rounded hover:bg-gray-100">권한 해제</button>
                          ) : (
                            <button onClick={() => { if (confirm(`${user.nickname}을 관리자로 승격?`)) changeRoleMut.mutate({ id: user.id, role: 'ADMIN' }) }}
                              className="px-2 py-1 text-xs bg-purple-50 text-purple-600 rounded hover:bg-purple-100">관리자 승격</button>
                          )
                        )}
                        {/* 삭제: SUPER_ADMIN은 ADMIN 삭제 가능, ADMIN은 일반유저만 */}
                        {user.id !== meId && user.role !== 'SUPER_ADMIN' && (isSuperAdmin || user.role === 'USER') && (
                          <button onClick={() => { if (confirm(`${user.nickname} 계정을 삭제?`)) deleteUserMut.mutate(user.id) }}
                            className="px-2 py-1 text-xs bg-red-50 text-red-500 rounded hover:bg-red-100">삭제</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!usersData?.content.length && <p className="text-center py-8 text-gray-400">회원이 없습니다.</p>}
          </div>
          <Pagination total={usersData?.totalPages ?? 0} current={userPage} onChange={setUserPage} />
        </div>
      )}

      {/* 프로젝트 관리 */}
      {activeTab === 'projects' && (
        <div>
          <input value={projectKeyword} onChange={e => { setProjectKeyword(e.target.value); setProjectPage(0) }}
            placeholder="프로젝트명 검색" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm mb-4" />
          <div className="space-y-3">
            {projectsData?.content.map((project: any) => (
              <div key={project.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-center gap-4">
                <div className="w-14 h-14 rounded-lg overflow-hidden bg-primary-50 flex items-center justify-center flex-shrink-0">
                  {project.thumbnailUrl ? <img src={project.thumbnailUrl} alt="" className="w-full h-full object-cover" /> : <span className="text-xl">🚀</span>}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <Link to={`/projects/${project.id}`} className="font-semibold text-gray-900 hover:text-primary-600 truncate">{project.title}</Link>
                    <span className={`px-1.5 py-0.5 text-xs rounded ${project.type === 'TEAM' ? 'bg-primary-100 text-primary-600' : 'bg-gray-100 text-gray-500'}`}>{project.type}</span>
                  </div>
                  <p className="text-xs text-gray-400">by {project.author.nickname} · {new Date(project.createdAt).toLocaleDateString()} · ❤️ {project.likeCount}</p>
                  <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{project.description}</p>
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  <button onClick={() => setEditingProject(project)}
                    className="px-3 py-1.5 text-xs bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100">수정</button>
                  <button onClick={() => { if (confirm(`"${project.title}" 강제 삭제?`)) deleteProjectMut.mutate(project.id) }}
                    className="px-3 py-1.5 text-xs bg-red-50 text-red-500 rounded-lg hover:bg-red-100">삭제</button>
                </div>
              </div>
            ))}
            {!projectsData?.content.length && <div className="text-center py-12 text-gray-400">프로젝트가 없습니다.</div>}
          </div>
          <Pagination total={projectsData?.totalPages ?? 0} current={projectPage} onChange={setProjectPage} />
        </div>
      )}

      {/* 모집글 관리 */}
      {activeTab === 'recruits' && (
        <div>
          <input value={recruitKeyword} onChange={e => { setRecruitKeyword(e.target.value); setRecruitPage(0) }}
            placeholder="모집글 제목 검색" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm mb-4" />
          <div className="space-y-3">
            {recruitsData?.content.map((recruit: any) => (
              <div key={recruit.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-center gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <Link to={`/recruit/${recruit.id}`} className="font-semibold text-gray-900 hover:text-primary-600 truncate">{recruit.title}</Link>
                    <span className={`px-1.5 py-0.5 text-xs rounded ${recruit.status === 'OPEN' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'}`}>
                      {recruit.status === 'OPEN' ? '모집중' : '마감'}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400">by {recruit.author?.nickname} · {new Date(recruit.createdAt).toLocaleDateString()} · {recruit.headcount}명 모집</p>
                  <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{recruit.description}</p>
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  <button onClick={() => setEditingRecruit(recruit)}
                    className="px-3 py-1.5 text-xs bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100">수정</button>
                  {recruit.status === 'OPEN' && (
                    <button onClick={() => { if (confirm(`강제 마감?`)) closeRecruitMut.mutate(recruit.id) }}
                      className="px-3 py-1.5 text-xs bg-yellow-50 text-yellow-600 rounded-lg hover:bg-yellow-100">강제마감</button>
                  )}
                  <button onClick={() => { if (confirm(`"${recruit.title}" 삭제?`)) deleteRecruitMut.mutate(recruit.id) }}
                    className="px-3 py-1.5 text-xs bg-red-50 text-red-500 rounded-lg hover:bg-red-100">삭제</button>
                </div>
              </div>
            ))}
            {!recruitsData?.content.length && <div className="text-center py-12 text-gray-400">모집글이 없습니다.</div>}
          </div>
          <Pagination total={recruitsData?.totalPages ?? 0} current={recruitPage} onChange={setRecruitPage} />
        </div>
      )}

      {/* 대화 관리 */}
      {activeTab === 'conversations' && (
        <div className="flex gap-4">
          {/* 대화 목록 */}
          <div className="flex-1 min-w-0">
            <input value={convKeyword} onChange={e => { setConvKeyword(e.target.value); setConvPage(0) }}
              placeholder="닉네임 검색" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm mb-4" />
            <div className="space-y-2">
              {convsData?.content.map((conv: any) => (
                <div key={conv.id}
                  onClick={() => setViewingConv(conv.id)}
                  className={`bg-white rounded-xl border shadow-sm p-4 cursor-pointer hover:shadow-md transition-shadow ${viewingConv === conv.id ? 'border-primary-300 bg-primary-50' : 'border-gray-100'}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-800">
                        {conv.user1.nickname} <span className="text-gray-400">↔</span> {conv.user2.nickname}
                      </p>
                      <p className="text-xs text-gray-400">{conv.user1.email} / {conv.user2.email}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-xs text-gray-400">{conv.messageCount}개 메시지</p>
                      <button onClick={(e) => { e.stopPropagation(); if (confirm('이 대화를 삭제?')) deleteConvMut.mutate(conv.id) }}
                        className="text-xs text-red-400 hover:text-red-600 mt-1">삭제</button>
                    </div>
                  </div>
                </div>
              ))}
              {!convsData?.content.length && <div className="text-center py-12 text-gray-400">대화가 없습니다.</div>}
            </div>
            <Pagination total={convsData?.totalPages ?? 0} current={convPage} onChange={setConvPage} />
          </div>

          {/* 대화 상세 */}
          {viewingConv && (
            <div className="w-80 flex-shrink-0 bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col" style={{ maxHeight: '70vh' }}>
              <div className="p-4 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <p className="font-medium text-sm">{convDetail?.user1?.nickname} ↔ {convDetail?.user2?.nickname}</p>
                  <button onClick={() => setViewingConv(null)} className="text-gray-400 hover:text-gray-600">✕</button>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {convDetail?.messages?.length === 0 && <p className="text-center text-gray-400 text-sm">메시지가 없습니다.</p>}
                {convDetail?.messages?.map((msg: any) => (
                  <div key={msg.id} className="group">
                    <div className="flex items-start gap-2">
                      <div className="flex-1">
                        <p className="text-xs font-medium text-gray-600 mb-0.5">{msg.senderNickname}</p>
                        {editingComment?.id === msg.id ? (
                          <div className="flex gap-1">
                            <input value={editingComment.content}
                              onChange={e => setEditingComment({ ...editingComment, content: e.target.value })}
                              className="flex-1 text-sm border border-gray-300 rounded px-2 py-1" />
                            <button onClick={() => updateCommentMut.mutate({ id: msg.id, content: editingComment.content })}
                              className="text-xs text-primary-600 px-1">저장</button>
                            <button onClick={() => setEditingComment(null)} className="text-xs text-gray-400 px-1">취소</button>
                          </div>
                        ) : (
                          <p className="text-sm text-gray-800 bg-gray-50 rounded-lg px-3 py-2">{msg.content}</p>
                        )}
                        <p className="text-xs text-gray-300 mt-0.5">{new Date(msg.createdAt).toLocaleString()}</p>
                      </div>
                      <div className="opacity-0 group-hover:opacity-100 flex gap-1 pt-1">
                        <button onClick={() => setEditingComment({ id: msg.id, content: msg.content })}
                          className="text-xs text-blue-400 hover:text-blue-600">수정</button>
                        <button onClick={() => { if (confirm('이 메시지를 삭제?')) deleteCommentMut.mutate(msg.id) }}
                          className="text-xs text-red-400 hover:text-red-600">삭제</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 워크스페이스 관리 */}
      {activeTab === 'workspaces' && (
        <div className="flex gap-4">
          {/* 목록 */}
          <div className="flex-1 min-w-0">
            <input value={wsKeyword} onChange={e => { setWsKeyword(e.target.value); setWsPage(0) }}
              placeholder="워크스페이스 이름 검색" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm mb-4" />
            <div className="space-y-2">
              {wsData?.content.map((ws: any) => (
                <div key={ws.id}
                  onClick={() => { setViewingWsId(ws.id); setWsDetailTab('members') }}
                  className={`bg-white rounded-xl border shadow-sm p-4 cursor-pointer hover:shadow-md transition-shadow ${viewingWsId === ws.id ? 'border-primary-300 bg-primary-50' : 'border-gray-100'}`}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="font-medium text-gray-900 truncate">{ws.title}</span>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium flex-shrink-0 ${ws.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-purple-100 text-purple-700'}`}>
                          {ws.status === 'ACTIVE' ? '진행 중' : '공개됨'}
                        </span>
                        {ws.sourceType === 'COMPETITION' && (
                          <span className="px-2 py-0.5 bg-purple-50 text-purple-600 border border-purple-200 rounded-full text-xs flex-shrink-0">🏆 대회</span>
                        )}
                      </div>
                      {ws.sourceTitle && (
                        <p className="text-xs text-gray-400">{ws.sourceType === 'COMPETITION' ? '대회: ' : '모집: '}{ws.sourceTitle}</p>
                      )}
                    </div>
                    <div className="flex-shrink-0 text-right ml-3">
                      <p className="text-xs text-gray-500">{ws.memberCount}명</p>
                      <p className="text-xs text-gray-400">{new Date(ws.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>
              ))}
              {!wsData?.content.length && <div className="text-center py-12 text-gray-400">워크스페이스가 없습니다.</div>}
            </div>
            <Pagination total={wsData?.totalPages ?? 0} current={wsPage} onChange={setWsPage} />
          </div>

          {/* 상세 패널 */}
          {viewingWsId && wsDetail && (
            <div className="w-96 flex-shrink-0 bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col" style={{ maxHeight: '80vh' }}>
              {/* 헤더 */}
              <div className="p-4 border-b border-gray-100">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 truncate">{wsDetail.title}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {wsDetail.sourceType === 'COMPETITION' ? `🏆 ${wsDetail.sourceTitle}` : wsDetail.sourceTitle}
                    </p>
                  </div>
                  <button onClick={() => setViewingWsId(null)} className="text-gray-400 hover:text-gray-600 ml-2 flex-shrink-0">✕</button>
                </div>
                {/* 액션 버튼 */}
                <div className="flex gap-2 mt-3">
                  <button
                    onClick={() => setEditingWs({ id: wsDetail.id, title: wsDetail.title, description: wsDetail.description || '' })}
                    className="flex-1 text-xs bg-blue-50 text-blue-600 py-1.5 rounded-lg hover:bg-blue-100"
                  >수정</button>
                  <button
                    onClick={() => { if (confirm(`"${wsDetail.title}" 워크스페이스를 삭제?`)) deleteWsMut.mutate(wsDetail.id) }}
                    className="flex-1 text-xs bg-red-50 text-red-500 py-1.5 rounded-lg hover:bg-red-100"
                  >삭제</button>
                </div>
                {/* 내부 탭 */}
                <div className="flex gap-1 mt-3 bg-gray-100 rounded-lg p-0.5">
                  {(['members', 'tasks', 'docs', 'chat'] as const).map(t => (
                    <button key={t} onClick={() => setWsDetailTab(t)}
                      className={`flex-1 text-xs py-1 rounded-md font-medium transition-all ${wsDetailTab === t ? 'bg-white text-primary-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
                      {t === 'members' ? `멤버(${wsDetail.members.length})` : t === 'tasks' ? `태스크(${wsDetail.tasks.length})` : t === 'docs' ? `문서(${wsDetail.docs.length})` : `채팅(${wsDetail.recentMessages.length})`}
                    </button>
                  ))}
                </div>
              </div>

              {/* 내용 */}
              <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {/* 멤버 */}
                {wsDetailTab === 'members' && wsDetail.members.map((m: any) => (
                  <div key={m.userId} className="flex items-center gap-3 p-2 rounded-lg border border-gray-100 group">
                    <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-xs font-bold text-primary-700 flex-shrink-0 overflow-hidden">
                      {m.profileImageUrl ? <img src={m.profileImageUrl} className="w-full h-full object-cover" alt="" /> : m.nickname[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{m.nickname}</p>
                      <p className="text-xs text-gray-400 truncate">{m.email}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 ${m.role === 'LEADER' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-500'}`}>
                      {m.role === 'LEADER' ? '리더' : '멤버'}
                    </span>
                    {m.role !== 'LEADER' && (
                      <button
                        onClick={() => { if (confirm(`${m.nickname} 강제 탈퇴?`)) removeWsMemberMut.mutate({ wsId: wsDetail.id, userId: m.userId }) }}
                        className="opacity-0 group-hover:opacity-100 text-xs text-red-400 hover:text-red-600 flex-shrink-0"
                      >퇴장</button>
                    )}
                  </div>
                ))}

                {/* 태스크 */}
                {wsDetailTab === 'tasks' && (
                  wsDetail.tasks.length === 0
                    ? <p className="text-center text-gray-400 text-sm py-8">태스크가 없습니다.</p>
                    : wsDetail.tasks.map((t: any) => (
                      <div key={t.id} className="flex items-center gap-3 p-2 rounded-lg border border-gray-100 group">
                        <span className={`text-xs px-1.5 py-0.5 rounded font-medium flex-shrink-0 ${
                          t.status === 'TODO' ? 'bg-gray-100 text-gray-600' :
                          t.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-600' :
                          'bg-green-100 text-green-600'
                        }`}>{t.status === 'TODO' ? '할일' : t.status === 'IN_PROGRESS' ? '진행' : '완료'}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-gray-800 truncate">{t.title}</p>
                          {t.assigneeNickname && <p className="text-xs text-gray-400">@{t.assigneeNickname}</p>}
                        </div>
                        <button
                          onClick={() => { if (confirm('태스크 삭제?')) deleteWsTaskMut.mutate({ wsId: wsDetail.id, taskId: t.id }) }}
                          className="opacity-0 group-hover:opacity-100 text-xs text-red-400 hover:text-red-600 flex-shrink-0"
                        >삭제</button>
                      </div>
                    ))
                )}

                {/* 기획 문서 */}
                {wsDetailTab === 'docs' && (
                  wsDetail.docs.length === 0
                    ? <p className="text-center text-gray-400 text-sm py-8">문서가 없습니다.</p>
                    : wsDetail.docs.map((d: any) => (
                      <div key={d.id} className="flex items-center gap-3 p-2 rounded-lg border border-gray-100 group">
                        <span className="text-lg flex-shrink-0">📄</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-gray-800 truncate">{d.title}</p>
                          <p className="text-xs text-gray-400">{d.authorNickname} · {new Date(d.updatedAt).toLocaleDateString()}</p>
                        </div>
                        <button
                          onClick={() => { if (confirm('문서 삭제?')) deleteWsDocMut.mutate({ wsId: wsDetail.id, docId: d.id }) }}
                          className="opacity-0 group-hover:opacity-100 text-xs text-red-400 hover:text-red-600 flex-shrink-0"
                        >삭제</button>
                      </div>
                    ))
                )}

                {/* 채팅 */}
                {wsDetailTab === 'chat' && (
                  wsDetail.recentMessages.length === 0
                    ? <p className="text-center text-gray-400 text-sm py-8">채팅 메시지가 없습니다.</p>
                    : wsDetail.recentMessages.map((msg: any) => (
                      <div key={msg.id} className="flex items-start gap-2 group">
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-gray-600 mb-0.5">{msg.senderNickname}</p>
                          <p className="text-sm text-gray-800 bg-gray-50 rounded-lg px-3 py-2">{msg.content}</p>
                          <p className="text-xs text-gray-400 mt-0.5">{new Date(msg.createdAt).toLocaleString()}</p>
                        </div>
                        <button
                          onClick={() => { if (confirm('메시지 삭제?')) deleteWsChatMut.mutate({ wsId: wsDetail.id, msgId: msg.id }) }}
                          className="opacity-0 group-hover:opacity-100 text-xs text-red-400 hover:text-red-600 flex-shrink-0 pt-1"
                        >삭제</button>
                      </div>
                    ))
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 프로젝트 수정 모달 */}
      {editingProject && (
        <EditModal
          title="프로젝트 수정"
          fields={[
            { key: 'title', label: '제목', value: editingProject.title },
            { key: 'description', label: '설명', value: editingProject.description, multiline: true },
            { key: 'deployUrl', label: '배포 URL', value: editingProject.deployUrl || '' },
            { key: 'githubUrl', label: 'GitHub URL', value: editingProject.githubUrl || '' },
          ]}
          onSave={(data) => updateProjectMut.mutate({ id: editingProject.id, data })}
          onClose={() => setEditingProject(null)}
        />
      )}

      {/* 모집글 수정 모달 */}
      {editingRecruit && (
        <EditModal
          title="모집글 수정"
          fields={[
            { key: 'title', label: '제목', value: editingRecruit.title },
            { key: 'description', label: '설명', value: editingRecruit.description, multiline: true },
            { key: 'ideaSummary', label: '아이디어 요약', value: editingRecruit.ideaSummary || '' },
            { key: 'headcount', label: '모집 인원', value: String(editingRecruit.headcount) },
          ]}
          onSave={(data) => updateRecruitMut.mutate({ id: editingRecruit.id, data: { ...data, headcount: Number(data.headcount) } })}
          onClose={() => setEditingRecruit(null)}
        />
      )}

      {/* 워크스페이스 수정 모달 */}
      {editingWs && (
        <EditModal
          title="워크스페이스 수정"
          fields={[
            { key: 'title', label: '제목', value: editingWs.title },
            { key: 'description', label: '설명', value: editingWs.description, multiline: true },
          ]}
          onSave={(data) => updateWsMut.mutate({ id: editingWs.id, data })}
          onClose={() => setEditingWs(null)}
        />
      )}
    </div>
  )
}

function Pagination({ total, current, onChange }: { total: number; current: number; onChange: (p: number) => void }) {
  if (total <= 1) return null
  return (
    <div className="flex justify-center gap-2 mt-4">
      {Array.from({ length: total }, (_, i) => (
        <button key={i} onClick={() => onChange(i)}
          className={`w-8 h-8 rounded-lg text-sm ${current === i ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
          {i + 1}
        </button>
      ))}
    </div>
  )
}
