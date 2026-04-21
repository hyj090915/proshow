import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useMutation } from '@tanstack/react-query'
import { projectsApi } from '../api/projects'
import { usersApi } from '../api/users'
import TechStackSelector from '../components/common/TechStackSelector'
import type { User } from '../types'

interface FormData {
  title: string
  description: string
  type: 'SOLO' | 'TEAM'
  deployUrl: string
  githubUrl: string
  videoUrl: string
  startDate: string
  endDate: string
}

interface MemberEntry {
  userId?: number
  nickname: string
  email?: string
  part: string
}

function MemberSearch({ onAdd }: { onAdd: (m: MemberEntry) => void }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<User[]>([])
  const [loading, setLoading] = useState(false)
  const [showManual, setShowManual] = useState(false)
  const [manualName, setManualName] = useState('')
  const [part, setPart] = useState('')
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const search = async (q: string) => {
    setQuery(q)
    if (q.trim().length < 1) { setResults([]); setOpen(false); return }
    setLoading(true)
    try {
      const res = await usersApi.searchUsers(q)
      setResults(res.data)
      setOpen(true)
    } finally {
      setLoading(false)
    }
  }

  const selectUser = (user: User) => {
    setPart('')
    setOpen(false)
    setQuery('')
    setResults([])
    // part 입력 후 추가 — 임시로 part는 빈 문자열로 추가하고 나중에 수정 가능
    onAdd({ userId: user.id, nickname: user.nickname, email: user.email, part: '' })
  }

  const addManual = () => {
    if (!manualName.trim()) return
    onAdd({ nickname: manualName.trim(), part })
    setManualName(''); setPart(''); setShowManual(false)
  }

  return (
    <div className="space-y-3">
      {/* 검색 */}
      <div ref={ref} className="relative">
        <input
          value={query}
          onChange={e => search(e.target.value)}
          placeholder="닉네임 또는 이메일로 팀원 검색"
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
        {loading && <span className="absolute right-3 top-2.5 text-xs text-gray-400">검색 중...</span>}
        {open && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-20 max-h-52 overflow-y-auto">
            {results.length > 0 ? (
              results.map(u => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => selectUser(u)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-gray-50 text-left"
                >
                  <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-sm font-bold text-primary-700 flex-shrink-0 overflow-hidden">
                    {u.profileImageUrl
                      ? <img src={u.profileImageUrl} className="w-full h-full object-cover" alt="" />
                      : u.nickname[0]}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">{u.nickname}</p>
                    <p className="text-xs text-gray-400">{u.email}</p>
                  </div>
                </button>
              ))
            ) : (
              <div className="px-3 py-3 text-sm text-gray-400 text-center">
                검색 결과 없음
                <button
                  type="button"
                  onClick={() => { setOpen(false); setShowManual(true) }}
                  className="block mx-auto mt-1 text-primary-600 hover:underline text-xs"
                >
                  이름만 직접 입력하기
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 직접 입력 */}
      {showManual && (
        <div className="flex gap-2 bg-gray-50 rounded-lg p-3">
          <input
            value={manualName}
            onChange={e => setManualName(e.target.value)}
            placeholder="이름"
            className="flex-1 border border-gray-300 rounded-lg px-2 py-1.5 text-sm"
          />
          <input
            value={part}
            onChange={e => setPart(e.target.value)}
            placeholder="역할 (예: 프론트엔드)"
            className="flex-1 border border-gray-300 rounded-lg px-2 py-1.5 text-sm"
          />
          <button
            type="button"
            onClick={addManual}
            className="px-3 py-1.5 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700"
          >추가</button>
          <button
            type="button"
            onClick={() => setShowManual(false)}
            className="px-2 py-1.5 text-gray-400 hover:text-gray-600 text-sm"
          >✕</button>
        </div>
      )}
    </div>
  )
}

export default function ProjectNew() {
  const navigate = useNavigate()
  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormData>({
    defaultValues: { type: 'SOLO' }
  })
  const projectType = watch('type')
  const [techStacks, setTechStacks] = useState<string[]>([])
  const [thumbnail, setThumbnail] = useState<File | null>(null)
  const [thumbnailPreview, setThumbnailPreview] = useState('')
  const [extraImages, setExtraImages] = useState<File[]>([])
  const [extraPreviews, setExtraPreviews] = useState<string[]>([])
  const [members, setMembers] = useState<MemberEntry[]>([])

  const createMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const res = await projectsApi.create({
        ...data,
        techStacks,
        members: members.map(m => ({ userId: m.userId, displayName: m.nickname, part: m.part })),
      })
      const project = res.data
      if (thumbnail) await projectsApi.uploadImage(project.id, thumbnail)
      if (extraImages.length > 0) await projectsApi.uploadImages(project.id, extraImages)
      return project
    },
    onSuccess: (project) => navigate(`/projects/${project.id}`),
  })

  const handleThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) { setThumbnail(file); setThumbnailPreview(URL.createObjectURL(file)) }
  }

  const handleExtraImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (!files.length) return
    const toAdd = files.slice(0, 10 - extraImages.length)
    setExtraImages(p => [...p, ...toAdd])
    setExtraPreviews(p => [...p, ...toAdd.map(f => URL.createObjectURL(f))])
    e.target.value = ''
  }

  const removeExtraImage = (idx: number) => {
    setExtraImages(p => p.filter((_, i) => i !== idx))
    setExtraPreviews(p => p.filter((_, i) => i !== idx))
  }

  const removeMember = (idx: number) => setMembers(p => p.filter((_, i) => i !== idx))
  const updatePart = (idx: number, part: string) =>
    setMembers(p => p.map((m, i) => i === idx ? { ...m, part } : m))

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">프로젝트 등록</h1>
      <form onSubmit={handleSubmit(data => createMutation.mutate(data))} className="space-y-6">

        {/* 대표 썸네일 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">대표 썸네일</label>
          <div
            className={`border-2 border-dashed border-gray-300 rounded-xl text-center cursor-pointer hover:border-primary-400 transition-colors ${thumbnailPreview ? 'p-0 overflow-hidden' : 'p-6'}`}
            onClick={() => document.getElementById('thumbnail-input')?.click()}
          >
            {thumbnailPreview
              ? <img src={thumbnailPreview} alt="미리보기" className="w-full h-auto rounded-xl" />
              : <div className="text-gray-400"><div className="text-4xl mb-2">📸</div><p className="text-sm">클릭하여 대표 이미지 업로드</p><p className="text-xs mt-1 text-gray-300">JPG, PNG, WebP 등</p></div>}
            <input id="thumbnail-input" type="file" accept="image/*" className="hidden" onChange={handleThumbnailChange} />
          </div>
        </div>

        {/* 작품 사진 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">작품 사진 <span className="text-gray-400 font-normal">(선택, 최대 10장)</span></label>
          {extraPreviews.length > 0 ? (
            <div className="grid grid-cols-3 gap-2 mb-2">
              {extraPreviews.map((src, idx) => (
                <div key={idx} className="relative group rounded-lg overflow-hidden aspect-square bg-gray-100">
                  <img src={src} alt="" className="w-full h-full object-cover" />
                  <button type="button" onClick={() => removeExtraImage(idx)}
                    className="absolute top-1 right-1 bg-black/60 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition">✕</button>
                </div>
              ))}
              {extraImages.length < 10 && (
                <label className="aspect-square border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center cursor-pointer hover:border-primary-400 text-gray-400">
                  <span className="text-2xl">+</span>
                  <input type="file" accept="image/*" multiple className="hidden" onChange={handleExtraImages} />
                </label>
              )}
            </div>
          ) : (
            <label className="flex items-center gap-3 border-2 border-dashed border-gray-300 rounded-xl p-4 cursor-pointer hover:border-primary-400 transition-colors">
              <span className="text-2xl">🖼️</span>
              <div className="text-sm text-gray-500"><p>사진 추가 (여러 장 동시 선택 가능)</p><p className="text-xs text-gray-400 mt-0.5">JPG, PNG, WebP 등 · 최대 10장</p></div>
              <input type="file" accept="image/*" multiple className="hidden" onChange={handleExtraImages} />
            </label>
          )}
        </div>

        {/* 첨부 영상 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">첨부 영상 URL <span className="text-gray-400 font-normal">(선택)</span></label>
          <input {...register('videoUrl')} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="https://youtube.com/watch?v=..." />
        </div>

        {/* 기본 정보 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">제목 *</label>
          <input {...register('title', { required: '제목을 입력하세요' })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500" placeholder="프로젝트 제목" />
          {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">설명 *</label>
          <textarea {...register('description', { required: '설명을 입력하세요' })} rows={5}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500" placeholder="프로젝트 소개를 작성해주세요" />
          {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>}
        </div>

        {/* 타입 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">프로젝트 유형 *</label>
          <div className="flex gap-4">
            {(['SOLO', 'TEAM'] as const).map(t => (
              <label key={t} className="flex items-center gap-2 cursor-pointer">
                <input type="radio" value={t} {...register('type')} className="text-primary-600" />
                <span className="text-sm">{t === 'SOLO' ? '개인 프로젝트' : '팀 프로젝트'}</span>
              </label>
            ))}
          </div>
        </div>

        {/* 팀원 (TEAM 선택 시) */}
        {projectType === 'TEAM' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">팀원 추가</label>

            {/* 추가된 팀원 목록 */}
            {members.length > 0 && (
              <div className="space-y-2 mb-3">
                {members.map((m, idx) => (
                  <div key={idx} className="flex items-center gap-3 bg-gray-50 rounded-lg px-3 py-2">
                    <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-sm font-bold text-primary-700 flex-shrink-0">
                      {m.nickname[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{m.nickname}</p>
                      {m.email && <p className="text-xs text-gray-400 truncate">{m.email}</p>}
                    </div>
                    <input
                      value={m.part}
                      onChange={e => updatePart(idx, e.target.value)}
                      placeholder="역할 입력"
                      className="w-28 border border-gray-300 rounded px-2 py-1 text-xs"
                    />
                    <button type="button" onClick={() => removeMember(idx)} className="text-gray-400 hover:text-red-500 text-sm flex-shrink-0">✕</button>
                  </div>
                ))}
              </div>
            )}

            <MemberSearch onAdd={m => setMembers(p => [...p, m])} />
          </div>
        )}

        {/* 링크 */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">배포 URL</label>
            <input {...register('deployUrl')} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="https://" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">GitHub URL</label>
            <input {...register('githubUrl')} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="https://github.com/" />
          </div>
        </div>

        {/* 제작 기간 */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">시작일</label>
            <input type="date" {...register('startDate')} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">종료일</label>
            <input type="date" {...register('endDate')} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
          </div>
        </div>

        {/* 기술스택 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">기술 스택</label>
          <TechStackSelector value={techStacks} onChange={setTechStacks} />
        </div>

        <div className="flex gap-3 pt-4">
          <button type="button" onClick={() => navigate(-1)} className="flex-1 border border-gray-300 text-gray-600 py-3 rounded-xl hover:bg-gray-50">취소</button>
          <button type="submit" disabled={createMutation.isPending}
            className="flex-1 bg-primary-600 text-white py-3 rounded-xl hover:bg-primary-700 disabled:opacity-50 font-medium">
            {createMutation.isPending ? '등록 중...' : '등록하기'}
          </button>
        </div>
        {createMutation.isError && (
          <p className="text-red-500 text-sm text-center">
            {(createMutation.error as any)?.response?.data?.message || (createMutation.error as any)?.message || '등록에 실패했습니다.'}
          </p>
        )}
      </form>
    </div>
  )
}
