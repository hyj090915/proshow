import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useMutation } from '@tanstack/react-query'
import { recruitsApi } from '../api/recruits'
import TechStackSelector from '../components/common/TechStackSelector'

interface FormData {
  title: string
  description: string
  ideaSummary: string
  headcount: number
}

const PARTS = ['프론트엔드', '백엔드', 'UI/UX 디자이너', 'iOS', 'Android', '풀스택', 'DevOps', 'AI/ML']

export default function RecruitNew() {
  const navigate = useNavigate()
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>()
  const [techStacks, setTechStacks] = useState<string[]>([])
  const [wantedParts, setWantedParts] = useState<string[]>([])
  const [customPart, setCustomPart] = useState('')

  const createMutation = useMutation({
    mutationFn: (data: FormData) => recruitsApi.create({ ...data, techStacks, wantedParts }),
    onSuccess: (res) => navigate(`/recruit/${res.data.id}`),
  })

  const togglePart = (part: string) => {
    if (wantedParts.includes(part)) {
      setWantedParts(wantedParts.filter(p => p !== part))
    } else {
      setWantedParts([...wantedParts, part])
    }
  }

  const addCustomPart = () => {
    const trimmed = customPart.trim()
    if (trimmed && !wantedParts.includes(trimmed)) {
      setWantedParts([...wantedParts, trimmed])
    }
    setCustomPart('')
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">팀원 모집 글 작성</h1>
      <form onSubmit={handleSubmit(data => createMutation.mutate(data))} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">제목 *</label>
          <input
            {...register('title', { required: '제목을 입력하세요' })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
            placeholder="어떤 팀원을 찾고 계신가요?"
          />
          {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">아이디어 한 줄 요약</label>
          <input
            {...register('ideaSummary')}
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
            placeholder="프로젝트를 한 줄로 표현해보세요"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">상세 설명 *</label>
          <textarea
            {...register('description', { required: '설명을 입력하세요' })}
            rows={5}
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
            placeholder="프로젝트 소개, 모집 기간, 진행 방식 등을 작성해주세요"
          />
          {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">모집 인원 *</label>
          <input
            type="number"
            {...register('headcount', { required: true, min: 1, max: 20 })}
            className="w-24 border border-gray-300 rounded-lg px-3 py-2"
            min={1} max={20} defaultValue={3}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">원하는 역할</label>
          <div className="flex flex-wrap gap-2 mb-2">
            {PARTS.map(part => (
              <button
                key={part}
                type="button"
                onClick={() => togglePart(part)}
                className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                  wantedParts.includes(part) ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-gray-600 border-gray-300 hover:border-primary-400'
                }`}
              >
                {part}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={customPart}
              onChange={e => setCustomPart(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addCustomPart() } }}
              placeholder="직접 입력"
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm"
            />
            <button type="button" onClick={addCustomPart} className="px-4 py-2 bg-gray-100 rounded-lg text-sm">추가</button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">기술 스택</label>
          <TechStackSelector value={techStacks} onChange={setTechStacks} />
        </div>

        <div className="flex gap-3 pt-4">
          <button type="button" onClick={() => navigate(-1)} className="flex-1 border border-gray-300 text-gray-600 py-3 rounded-xl">취소</button>
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="flex-1 bg-primary-600 text-white py-3 rounded-xl hover:bg-primary-700 disabled:opacity-50 font-medium"
          >
            {createMutation.isPending ? '등록 중...' : '등록하기'}
          </button>
        </div>
      </form>
    </div>
  )
}
