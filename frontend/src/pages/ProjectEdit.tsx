import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { projectsApi } from '../api/projects'
import TechStackSelector from '../components/common/TechStackSelector'
import type { Project } from '../types'

interface FormData {
  title: string
  description: string
  type: string
  deployUrl: string
  githubUrl: string
  startDate: string
  endDate: string
}

export default function ProjectEdit() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [techStacks, setTechStacks] = useState<string[]>([])

  const { data: project } = useQuery<Project>({
    queryKey: ['project', id],
    queryFn: () => projectsApi.getById(Number(id)).then(r => r.data),
    enabled: !!id,
  })

  const { register, handleSubmit, reset } = useForm<FormData>()

  useEffect(() => {
    if (project) {
      reset({
        title: project.title,
        description: project.description,
        type: project.type,
        deployUrl: project.deployUrl || '',
        githubUrl: project.githubUrl || '',
        startDate: project.startDate || '',
        endDate: project.endDate || '',
      })
      setTechStacks(project.techStacks)
    }
  }, [project, reset])

  const updateMutation = useMutation({
    mutationFn: (data: FormData) => projectsApi.update(Number(id), { ...data, techStacks }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', id] })
      navigate(`/projects/${id}`)
    },
  })

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">프로젝트 수정</h1>
      <form onSubmit={handleSubmit(data => updateMutation.mutate(data))} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">제목</label>
          <input {...register('title')} className="w-full border border-gray-300 rounded-lg px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">설명</label>
          <textarea {...register('description')} rows={5} className="w-full border border-gray-300 rounded-lg px-3 py-2" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">배포 URL</label>
            <input {...register('deployUrl')} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">GitHub URL</label>
            <input {...register('githubUrl')} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
          </div>
        </div>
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
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">기술 스택</label>
          <TechStackSelector value={techStacks} onChange={setTechStacks} />
        </div>
        <div className="flex gap-3 pt-4">
          <button type="button" onClick={() => navigate(-1)} className="flex-1 border border-gray-300 text-gray-600 py-3 rounded-xl hover:bg-gray-50">
            취소
          </button>
          <button type="submit" disabled={updateMutation.isPending} className="flex-1 bg-primary-600 text-white py-3 rounded-xl hover:bg-primary-700 disabled:opacity-50 font-medium">
            {updateMutation.isPending ? '저장 중...' : '저장하기'}
          </button>
        </div>
      </form>
    </div>
  )
}
