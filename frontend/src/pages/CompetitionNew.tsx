import { useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import competitionsApi from '../api/competitions'
import { useMe } from '../hooks/useAuth'
import { useEffect, useRef, useState } from 'react'
import { Competition } from '../types'

interface FormData {
  title: string
  description: string
  type: string
  organizer: string
  applyUrl: string
  prize: string
  registrationDeadline: string
  competitionStartDate: string
  competitionEndDate: string
  maxTeamSize: number
  minTeamSize: number
  status: string
}

export default function CompetitionNew() {
  const navigate = useNavigate()
  const { id } = useParams<{ id?: string }>()
  const isEdit = !!id
  const qc = useQueryClient()
  const { data: me } = useMe()
  const isAdmin = me?.role === 'ADMIN' || me?.role === 'SUPER_ADMIN'

  const [posterPreview, setPosterPreview] = useState<string | null>(null)
  const [posterFile, setPosterFile] = useState<File | null>(null)
  const [savedId, setSavedId] = useState<number | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    defaultValues: { type: 'INTERNAL', status: 'OPEN', maxTeamSize: 5, minTeamSize: 1 },
  })

  const { data: existing } = useQuery<Competition>({
    queryKey: ['competition', Number(id)],
    queryFn: () => competitionsApi.getById(Number(id)),
    enabled: isEdit,
  })

  useEffect(() => {
    if (existing) {
      reset({
        title: existing.title,
        description: existing.description,
        type: existing.type,
        organizer: existing.organizer || '',
        applyUrl: existing.applyUrl || '',
        prize: existing.prize || '',
        registrationDeadline: existing.registrationDeadline
          ? new Date(existing.registrationDeadline).toISOString().slice(0, 16) : '',
        competitionStartDate: existing.competitionStartDate || '',
        competitionEndDate: existing.competitionEndDate || '',
        maxTeamSize: existing.maxTeamSize,
        minTeamSize: existing.minTeamSize,
        status: existing.status,
      })
      if (existing.imageUrl) setPosterPreview(existing.imageUrl)
    }
  }, [existing, reset])

  const uploadPoster = useMutation({
    mutationFn: ({ cid, file }: { cid: number; file: File }) =>
      competitionsApi.uploadPoster(cid, file),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['competition', vars.cid] })
    },
  })

  const createMutation = useMutation({
    mutationFn: (data: FormData) => competitionsApi.create({
      ...data,
      maxTeamSize: Number(data.maxTeamSize),
      minTeamSize: Number(data.minTeamSize),
      registrationDeadline: data.registrationDeadline || undefined,
      competitionStartDate: data.competitionStartDate || undefined,
      competitionEndDate: data.competitionEndDate || undefined,
    }),
    onSuccess: async (res) => {
      if (posterFile) {
        await uploadPoster.mutateAsync({ cid: res.id, file: posterFile })
      }
      navigate(`/competitions/${res.id}`)
    },
    onError: (e: any) => alert(e.response?.data?.message || '등록에 실패했습니다.'),
  })

  const updateMutation = useMutation({
    mutationFn: (data: FormData) => competitionsApi.update(Number(id), {
      ...data,
      maxTeamSize: Number(data.maxTeamSize),
      minTeamSize: Number(data.minTeamSize),
    }),
    onSuccess: async () => {
      if (posterFile) {
        await uploadPoster.mutateAsync({ cid: Number(id), file: posterFile })
      }
      navigate(`/competitions/${id}`)
    },
    onError: (e: any) => alert(e.response?.data?.message || '수정에 실패했습니다.'),
  })

  if (!isAdmin) {
    return <div className="text-center py-20 text-gray-400">관리자만 접근 가능합니다.</div>
  }

  const onSubmit = (data: FormData) => {
    isEdit ? updateMutation.mutate(data) : createMutation.mutate(data)
  }
  const isPending = createMutation.isPending || updateMutation.isPending || uploadPoster.isPending

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setPosterFile(file)
    setPosterPreview(URL.createObjectURL(file))
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">{isEdit ? '대회 수정' : '대회 등록'}</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

        {/* 포스터 업로드 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">대회 포스터</label>
          <div
            onClick={() => fileInputRef.current?.click()}
            className="relative cursor-pointer rounded-xl border-2 border-dashed border-gray-300 hover:border-primary-400 transition-colors overflow-hidden"
            style={{ height: posterPreview ? 'auto' : '160px' }}
          >
            {posterPreview ? (
              <div className="relative">
                <img src={posterPreview} alt="포스터 미리보기" className="w-full object-contain max-h-72 rounded-xl" />
                <div className="absolute inset-0 bg-black/30 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center rounded-xl">
                  <span className="text-white text-sm font-medium">클릭하여 변경</span>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-400 gap-2">
                <span className="text-3xl">🖼️</span>
                <span className="text-sm">클릭하여 포스터 업로드</span>
                <span className="text-xs">JPG, PNG, WebP (권장 비율 3:4)</span>
              </div>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />
          {posterPreview && (
            <button
              type="button"
              onClick={() => { setPosterPreview(null); setPosterFile(null) }}
              className="mt-1 text-xs text-red-400 hover:text-red-600"
            >
              포스터 제거
            </button>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">대회명 *</label>
          <input
            {...register('title', { required: '대회명을 입력하세요' })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            placeholder="예) 2025 전국 SW 해카톤"
          />
          {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">구분 *</label>
            <select
              {...register('type')}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="INTERNAL">교내</option>
              <option value="EXTERNAL">교외</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">상태 *</label>
            <select
              {...register('status')}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="UPCOMING">예정</option>
              <option value="OPEN">진행중</option>
              <option value="CLOSED">마감</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">상세 내용 *</label>
          <textarea
            {...register('description', { required: '내용을 입력하세요' })}
            rows={5}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
            placeholder="대회 개요, 참가 자격, 일정 등을 상세히 작성해주세요."
          />
          {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">주관 기관</label>
            <input
              {...register('organizer')}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="예) 과학기술정보통신부"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">시상 내용</label>
            <input
              {...register('prize')}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="예) 대상 500만원"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">공식 접수 URL</label>
          <input
            {...register('applyUrl')}
            type="url"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            placeholder="https://..."
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">접수 마감일시</label>
            <input
              {...register('registrationDeadline')}
              type="datetime-local"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">대회 시작일</label>
            <input
              {...register('competitionStartDate')}
              type="date"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">대회 종료일</label>
            <input
              {...register('competitionEndDate')}
              type="date"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">최소 팀원 수</label>
            <input
              {...register('minTeamSize', { min: 1 })}
              type="number"
              min={1}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">최대 팀원 수</label>
            <input
              {...register('maxTeamSize', { min: 1 })}
              type="number"
              min={1}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={isPending}
            className="flex-1 bg-primary-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-primary-700 disabled:opacity-50"
          >
            {isPending ? '저장 중...' : isEdit ? '수정 완료' : '대회 등록'}
          </button>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex-1 border border-gray-300 text-gray-600 py-2.5 rounded-lg text-sm hover:bg-gray-50"
          >
            취소
          </button>
        </div>
      </form>
    </div>
  )
}
