import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { projectsApi } from '../api/projects'
import ProjectCard from '../components/project/ProjectCard'
import { useMe } from '../hooks/useAuth'
import type { PageResponse, ProjectSummary } from '../types'

const POPULAR_STACKS = ['React', 'Spring Boot', 'Node.js', 'Python', 'TypeScript', 'MySQL', 'Docker', 'Kotlin']

export default function Home() {
  const { data: me } = useMe()
  const [selectedTech, setSelectedTech] = useState('')
  const [selectedType, setSelectedType] = useState('')
  const [sort, setSort] = useState('latest')
  const [page, setPage] = useState(0)

  const { data, isLoading } = useQuery<PageResponse<ProjectSummary>>({
    queryKey: ['projects', page, selectedTech, selectedType, sort],
    queryFn: () => projectsApi.getList({ page, size: 12, techStack: selectedTech || undefined, type: selectedType || undefined, sort }).then(r => r.data),
  })

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">프로젝트 갤러리</h1>
        {me && (
          <Link
            to="/projects/new"
            className="bg-primary-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-primary-700"
          >
            + 프로젝트 등록
          </Link>
        )}
      </div>

      {/* 필터 */}
      <div className="bg-white rounded-xl p-4 mb-6 shadow-sm border border-gray-100">
        <div className="flex flex-wrap gap-2 mb-3">
          <button
            onClick={() => { setSelectedTech(''); setPage(0) }}
            className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${!selectedTech ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-gray-600 border-gray-300 hover:border-primary-400'}`}
          >
            전체
          </button>
          {POPULAR_STACKS.map(tech => (
            <button
              key={tech}
              onClick={() => { setSelectedTech(tech === selectedTech ? '' : tech); setPage(0) }}
              className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${selectedTech === tech ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-gray-600 border-gray-300 hover:border-primary-400'}`}
            >
              {tech}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-4">
          <div className="flex gap-2">
            {['', 'SOLO', 'TEAM'].map(type => (
              <button
                key={type}
                onClick={() => { setSelectedType(type); setPage(0) }}
                className={`px-4 py-1.5 rounded-lg text-sm transition-colors ${selectedType === type ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >
                {type || '전체'}
              </button>
            ))}
          </div>
          <div className="ml-auto flex gap-2">
            {[['latest', '최신순'], ['likes', '인기순']].map(([val, label]) => (
              <button
                key={val}
                onClick={() => { setSort(val); setPage(0) }}
                className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${sort === val ? 'bg-primary-600 text-white' : 'text-gray-500 hover:text-gray-800'}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 카드 그리드 */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden animate-pulse">
              <div className="aspect-video bg-gray-200" />
              <div className="p-4 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-3 bg-gray-200 rounded w-full" />
                <div className="h-3 bg-gray-200 rounded w-2/3" />
              </div>
            </div>
          ))}
        </div>
      ) : data?.content.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <div className="text-5xl mb-4">📭</div>
          <p>등록된 프로젝트가 없습니다.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data?.content.map(project => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}

      {/* 페이지네이션 */}
      {data && data.totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
          {Array.from({ length: data.totalPages }).map((_, i) => (
            <button
              key={i}
              onClick={() => setPage(i)}
              className={`w-9 h-9 rounded-lg text-sm transition-colors ${i === page ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 border border-gray-300 hover:border-primary-400'}`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
