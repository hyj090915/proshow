import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery } from '@tanstack/react-query'
import competitionsApi from '../api/competitions'
import { Competition } from '../types'
import { TECH_STACK_LIST } from '../types'

const PARTS = ['프론트엔드', '백엔드', '디자이너', 'AI/ML', '기획', '풀스택', 'DevOps', '앱(iOS)', '앱(Android)']

interface FormData {
  name: string
  description: string
  headcount: number
  leaderPart: string
}

export default function CompetitionTeamNew() {
  const { id: competitionId } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [wantedParts, setWantedParts] = useState<string[]>([])
  const [techStacks, setTechStacks] = useState<string[]>([])
  const [customPart, setCustomPart] = useState('')

  const { data: competition } = useQuery<Competition>({
    queryKey: ['competition', Number(competitionId)],
    queryFn: () => competitionsApi.getById(Number(competitionId)),
  })

  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormData>({
    defaultValues: { headcount: 4 },
  })

  const togglePart = (p: string) =>
    setWantedParts(prev => prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p])

  const toggleStack = (s: string) =>
    setTechStacks(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s])

  const addCustomPart = () => {
    if (customPart.trim() && !wantedParts.includes(customPart.trim())) {
      setWantedParts(prev => [...prev, customPart.trim()])
      setCustomPart('')
    }
  }

  const createMutation = useMutation({
    mutationFn: (data: FormData) => competitionsApi.createTeam(Number(competitionId), {
      name: data.name,
      description: data.description,
      headcount: Number(data.headcount),
      leaderPart: data.leaderPart,
      wantedParts,
      techStacks,
    }),
    onSuccess: () => navigate(`/competitions/${competitionId}`),
    onError: (e: any) => alert(e.response?.data?.message || '팀 생성에 실패했습니다.'),
  })

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="mb-6">
        <button onClick={() => navigate(-1)} className="text-sm text-gray-500 hover:text-gray-700 mb-2">← 뒤로</button>
        <h1 className="text-2xl font-bold text-gray-900">팀 만들기</h1>
        {competition && (
          <p className="text-sm text-gray-500 mt-1">대회: {competition.title}</p>
        )}
      </div>

      <form onSubmit={handleSubmit(d => createMutation.mutate(d))} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">팀 이름 *</label>
          <input
            {...register('name', { required: '팀 이름을 입력하세요' })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            placeholder="예) 팀 혁신"
          />
          {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">팀 소개</label>
          <textarea
            {...register('description')}
            rows={3}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
            placeholder="팀의 방향성이나 아이디어를 간략히 소개해주세요."
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">모집 인원 *</label>
            <input
              {...register('headcount', { required: true, min: 1 })}
              type="number"
              min={1}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">내 파트 *</label>
            <input
              {...register('leaderPart', { required: '내 담당 파트를 입력하세요' })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="예) 백엔드"
            />
            {errors.leaderPart && <p className="text-red-500 text-xs mt-1">{errors.leaderPart.message}</p>}
          </div>
        </div>

        {/* 원하는 파트 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">모집 파트</label>
          <div className="flex flex-wrap gap-2 mb-2">
            {PARTS.map(p => (
              <button
                key={p}
                type="button"
                onClick={() => togglePart(p)}
                className={`px-3 py-1 rounded-full text-sm border transition-colors ${
                  wantedParts.includes(p)
                    ? 'bg-orange-500 text-white border-orange-500'
                    : 'border-gray-300 text-gray-600 hover:border-orange-400'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              value={customPart}
              onChange={e => setCustomPart(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addCustomPart() } }}
              placeholder="직접 입력 후 엔터"
              className="flex-1 border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <button type="button" onClick={addCustomPart}
              className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50">
              추가
            </button>
          </div>
          {wantedParts.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {wantedParts.map(p => (
                <span key={p} className="flex items-center gap-1 bg-orange-50 text-orange-600 border border-orange-200 px-2 py-0.5 rounded-full text-xs">
                  {p}
                  <button type="button" onClick={() => togglePart(p)} className="hover:text-orange-800">✕</button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* 기술스택 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">기술 스택</label>
          <div className="flex flex-wrap gap-2">
            {TECH_STACK_LIST.map(s => (
              <button
                key={s}
                type="button"
                onClick={() => toggleStack(s)}
                className={`px-2.5 py-1 rounded-full text-xs border transition-colors ${
                  techStacks.includes(s)
                    ? 'bg-primary-600 text-white border-primary-600'
                    : 'border-gray-300 text-gray-600 hover:border-primary-500'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="flex-1 bg-primary-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-primary-700 disabled:opacity-50"
          >
            {createMutation.isPending ? '생성 중...' : '팀 만들기'}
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
