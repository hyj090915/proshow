import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { usersApi } from '../api/users'
import { projectsApi } from '../api/projects'
import { useMe } from '../hooks/useAuth'
import TechStackSelector from '../components/common/TechStackSelector'
import Badge from '../components/common/Badge'
import type { ProjectSummary } from '../types'

interface FormData {
  nickname: string
  bio: string
  grade: string
  classNum: string
}

type Tab = 'profile' | 'projects'

export default function MyPage() {
  const { data: me } = useMe()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState<Tab>('profile')
  const [techStacks, setTechStacks] = useState<string[]>(me?.techStacks || [])

  const { register, handleSubmit } = useForm<FormData>({
    values: {
      nickname: me?.nickname || '',
      bio: me?.bio || '',
      grade: me?.grade?.toString() || '',
      classNum: me?.classNum?.toString() || '',
    }
  })

  // 프로필 수정
  const updateMutation = useMutation({
    mutationFn: (data: FormData) => usersApi.updateProfile({
      nickname: data.nickname,
      bio: data.bio,
      techStacks,
      grade: data.grade ? Number(data.grade) : null,
      classNum: data.classNum ? Number(data.classNum) : null,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['me'] })
      alert('프로필이 저장됐습니다.')
    },
  })

  // 프로필 이미지
  const imageMutation = useMutation({
    mutationFn: (file: File) => usersApi.uploadProfileImage(file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['me'] })
      queryClient.invalidateQueries({ queryKey: ['user', String(me?.id)] })
    },
    onError: () => alert('이미지 업로드에 실패했습니다.'),
  })

  // 내 프로젝트 목록
  const { data: myProjects, isLoading: projectsLoading } = useQuery<ProjectSummary[]>({
    queryKey: ['userProjects', String(me?.id)],
    queryFn: () => usersApi.getUserProjects(me!.id).then(r => r.data),
    enabled: !!me && activeTab === 'projects',
  })

  // 프로젝트 삭제
  const deleteMutation = useMutation({
    mutationFn: (id: number) => projectsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userProjects', String(me?.id)] })
    },
    onError: () => alert('삭제에 실패했습니다.'),
  })

  if (!me) return <div className="text-center py-16 text-gray-400">로그인이 필요합니다.</div>

  const tabs = [
    { key: 'profile' as Tab, label: '프로필 수정' },
    { key: 'projects' as Tab, label: '내 프로젝트' },
  ]

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">마이페이지</h1>

      {/* 탭 */}
      <div className="flex gap-1 mb-6 bg-gray-100 rounded-xl p-1">
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.key
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── 프로필 수정 탭 ── */}
      {activeTab === 'profile' && (
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
          {/* 프로필 이미지 */}
          <div className="flex items-center gap-6 mb-8">
            <div className="relative">
              <div className="w-20 h-20 rounded-full bg-primary-100 flex items-center justify-center text-3xl font-bold text-primary-700 overflow-hidden">
                {me.profileImageUrl ? (
                  <img src={me.profileImageUrl} alt={me.nickname} className="w-full h-full object-cover" />
                ) : (
                  me.nickname[0]
                )}
              </div>
              <label className="absolute bottom-0 right-0 bg-white border border-gray-300 rounded-full w-7 h-7 flex items-center justify-center cursor-pointer hover:bg-gray-50">
                <span className="text-xs">✏️</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={e => { const f = e.target.files?.[0]; if (f) imageMutation.mutate(f) }}
                />
              </label>
            </div>
            <div>
              <p className="font-semibold text-gray-800">{me.nickname}</p>
              <p className="text-sm text-gray-400">{me.email}</p>
              {imageMutation.isPending && <p className="text-xs text-primary-500 mt-1">업로드 중...</p>}
            </div>
          </div>

          <form onSubmit={handleSubmit(data => updateMutation.mutate(data))} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">닉네임</label>
              <input {...register('nickname')} className="w-full border border-gray-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">한줄 소개</label>
              <textarea {...register('bio')} rows={3} className="w-full border border-gray-300 rounded-lg px-3 py-2" placeholder="자신을 소개해주세요" />
            </div>
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">학년 <span className="text-gray-400 font-normal">(선택)</span></label>
                <select {...register('grade')} className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-white">
                  <option value="">선택 안 함</option>
                  <option value="1">1학년</option>
                  <option value="2">2학년</option>
                  <option value="3">3학년</option>
                </select>
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">반 <span className="text-gray-400 font-normal">(선택)</span></label>
                <select {...register('classNum')} className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-white">
                  <option value="">선택 안 함</option>
                  {[1,2,3,4,5,6].map(n => (
                    <option key={n} value={n}>{n}반</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">기술 스택</label>
              <TechStackSelector value={techStacks} onChange={setTechStacks} />
            </div>
            <button
              type="submit"
              disabled={updateMutation.isPending}
              className="w-full bg-primary-600 text-white py-3 rounded-xl hover:bg-primary-700 disabled:opacity-50 font-medium"
            >
              {updateMutation.isPending ? '저장 중...' : '저장하기'}
            </button>
          </form>
        </div>
      )}

      {/* ── 내 프로젝트 탭 ── */}
      {activeTab === 'projects' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <p className="text-sm text-gray-500">내가 참여한 모든 프로젝트</p>
            <Link
              to="/projects/new"
              className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700"
            >
              + 새 프로젝트 등록
            </Link>
          </div>

          {projectsLoading ? (
            <div className="space-y-3">
              {[1,2,3].map(i => (
                <div key={i} className="bg-white rounded-xl p-4 border border-gray-100 animate-pulse">
                  <div className="flex gap-4">
                    <div className="w-20 h-20 bg-gray-200 rounded-lg flex-shrink-0" />
                    <div className="flex-1 space-y-2 pt-1">
                      <div className="h-4 bg-gray-200 rounded w-1/2" />
                      <div className="h-3 bg-gray-200 rounded w-full" />
                      <div className="h-3 bg-gray-200 rounded w-3/4" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : !myProjects?.length ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
              <p className="text-4xl mb-3">🚀</p>
              <p className="text-gray-500 mb-4">아직 참여한 프로젝트가 없습니다.</p>
              <Link to="/projects/new" className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700">
                첫 프로젝트 등록하기
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {myProjects.map(project => {
                const isAuthor = project.author.id === me.id
                return (
                  <div key={project.id} className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex gap-4 p-4">
                      {/* 썸네일 */}
                      <Link to={`/projects/${project.id}`} className="flex-shrink-0">
                        <div className="w-20 h-20 rounded-lg overflow-hidden bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center">
                          {project.thumbnailUrl ? (
                            <img src={project.thumbnailUrl} alt={project.title} className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-2xl">🚀</span>
                          )}
                        </div>
                      </Link>

                      {/* 정보 */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <Link to={`/projects/${project.id}`} className="font-semibold text-gray-900 hover:text-primary-600 truncate">
                            {project.title}
                          </Link>
                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            <Badge variant={project.type === 'TEAM' ? 'primary' : 'default'} size="sm">
                              {project.type}
                            </Badge>
                            {!isAuthor && (
                              <span className="px-2 py-0.5 text-xs bg-gray-100 text-gray-500 rounded-full">참여</span>
                            )}
                          </div>
                        </div>
                        <p className="text-sm text-gray-500 line-clamp-1 mb-2">{project.description}</p>
                        <div className="flex flex-wrap gap-1 mb-2">
                          {project.techStacks.slice(0, 4).map(ts => (
                            <Badge key={ts} size="sm">{ts}</Badge>
                          ))}
                          {project.techStacks.length > 4 && (
                            <span className="text-xs text-gray-400">+{project.techStacks.length - 4}</span>
                          )}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-gray-400">
                          <span>❤️ {project.likeCount}</span>
                          <span className="mx-1">·</span>
                          <span>{new Date(project.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>

                    {/* 액션 버튼 — 작성자만 */}
                    {isAuthor && (
                      <div className="border-t border-gray-50 px-4 py-2.5 flex gap-2">
                        <Link
                          to={`/projects/${project.id}/edit`}
                          className="flex-1 text-center py-1.5 border border-gray-200 rounded-lg text-xs text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-colors"
                        >
                          수정하기
                        </Link>
                        <Link
                          to={`/projects/${project.id}`}
                          className="flex-1 text-center py-1.5 border border-primary-200 rounded-lg text-xs text-primary-600 hover:bg-primary-50 transition-colors"
                        >
                          상세보기
                        </Link>
                        <button
                          onClick={() => {
                            if (confirm(`"${project.title}" 프로젝트를 삭제하시겠습니까?\n이 작업은 되돌릴 수 없습니다.`))
                              deleteMutation.mutate(project.id)
                          }}
                          disabled={deleteMutation.isPending}
                          className="flex-1 py-1.5 border border-red-100 rounded-lg text-xs text-red-400 hover:bg-red-50 hover:text-red-600 transition-colors disabled:opacity-50"
                        >
                          삭제
                        </button>
                      </div>
                    )}
                    {/* 참여 멤버는 상세보기만 */}
                    {!isAuthor && (
                      <div className="border-t border-gray-50 px-4 py-2.5">
                        <Link
                          to={`/projects/${project.id}`}
                          className="block text-center py-1.5 border border-primary-200 rounded-lg text-xs text-primary-600 hover:bg-primary-50 transition-colors"
                        >
                          상세보기
                        </Link>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
