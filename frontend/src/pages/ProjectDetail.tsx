import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { projectsApi } from '../api/projects'
import { useMe } from '../hooks/useAuth'
import CommentSection from '../components/project/CommentSection'
import Badge from '../components/common/Badge'
import type { Project } from '../types'

function getYoutubeId(url: string) {
  const m = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/)
  return m ? m[1] : null
}

function VideoEmbed({ url }: { url: string }) {
  const ytId = getYoutubeId(url)
  if (ytId) {
    return (
      <div className="aspect-video rounded-xl overflow-hidden">
        <iframe
          src={`https://www.youtube.com/embed/${ytId}`}
          className="w-full h-full"
          allowFullScreen
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        />
      </div>
    )
  }
  // 직접 영상 파일 URL
  if (url.match(/\.(mp4|webm|ogg|mov)(\?|$)/i)) {
    return (
      <video controls className="w-full rounded-xl">
        <source src={url} />
      </video>
    )
  }
  // 그 외 링크
  return (
    <a href={url} target="_blank" rel="noreferrer"
      className="flex items-center gap-2 text-primary-600 hover:underline text-sm">
      🎬 영상 보기
    </a>
  )
}

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: me } = useMe()
  const queryClient = useQueryClient()
  const [lightbox, setLightbox] = useState<string | null>(null)

  const { data: project, isLoading } = useQuery<Project>({
    queryKey: ['project', id],
    queryFn: () => projectsApi.getById(Number(id)).then(r => r.data),
    enabled: !!id,
  })

  const likeMutation = useMutation({
    mutationFn: () => projectsApi.toggleLike(Number(id)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['project', id] }),
  })

  const deleteMutation = useMutation({
    mutationFn: () => projectsApi.delete(Number(id)),
    onSuccess: () => navigate('/'),
  })

  if (isLoading) return <div className="flex justify-center py-16"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" /></div>
  if (!project) return <div className="text-center py-16 text-gray-400">프로젝트를 찾을 수 없습니다.</div>

  const isAuthor = me?.id === project.author.id
  const isMember = project.members.some(m => m.userId === me?.id)

  return (
    <div className="max-w-4xl mx-auto">
      {/* 대표 썸네일 */}
      <div className="rounded-2xl overflow-hidden bg-gray-100 mb-8 aspect-video">
        {project.thumbnailUrl ? (
          <img src={project.thumbnailUrl} alt={project.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100">
            <span className="text-8xl">🚀</span>
          </div>
        )}
      </div>

      {/* 헤더 */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold text-gray-900">{project.title}</h1>
            <Badge variant={project.type === 'TEAM' ? 'primary' : 'default'} size="md">{project.type}</Badge>
          </div>
          <p className="text-gray-400 text-sm">
            {new Date(project.createdAt).toLocaleDateString()} · {project.author.nickname}
          </p>
        </div>
        <div className="flex gap-2">
          {isMember && (
            <Link
              to={`/projects/${project.id}/chat`}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700 flex items-center gap-1"
            >
              💬 단체 채팅
            </Link>
          )}
          {isAuthor && (
            <>
              <Link to={`/projects/${project.id}/edit`} className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">수정</Link>
              <button
                onClick={() => { if (confirm('삭제하시겠습니까?')) deleteMutation.mutate() }}
                className="px-4 py-2 bg-red-50 text-red-600 border border-red-200 rounded-lg text-sm hover:bg-red-100"
              >삭제</button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* 설명 */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h2 className="font-semibold text-gray-800 mb-3">프로젝트 소개</h2>
            <p className="text-gray-600 whitespace-pre-wrap leading-relaxed">{project.description}</p>
          </div>

          {/* 작품 사진 갤러리 */}
          {project.images && project.images.length > 0 && (
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <h2 className="font-semibold text-gray-800 mb-4">작품 사진</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {project.images.map((src, idx) => (
                  <div
                    key={idx}
                    className="aspect-square rounded-lg overflow-hidden bg-gray-100 cursor-pointer hover:opacity-90 transition"
                    onClick={() => setLightbox(src)}
                  >
                    <img src={src} alt={`작품 사진 ${idx + 1}`} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 첨부 영상 */}
          {project.videoUrl && (
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <h2 className="font-semibold text-gray-800 mb-4">첨부 영상</h2>
              <VideoEmbed url={project.videoUrl} />
            </div>
          )}

          {/* 링크 */}
          {(project.deployUrl || project.githubUrl) && (
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <h2 className="font-semibold text-gray-800 mb-3">링크</h2>
              <div className="flex gap-3">
                {project.deployUrl && (
                  <a href={project.deployUrl} target="_blank" rel="noreferrer"
                    className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700">
                    🌐 배포 사이트
                  </a>
                )}
                {project.githubUrl && (
                  <a href={project.githubUrl} target="_blank" rel="noreferrer"
                    className="flex items-center gap-2 px-4 py-2 bg-gray-800 text-white rounded-lg text-sm hover:bg-gray-900">
                    📦 GitHub
                  </a>
                )}
              </div>
            </div>
          )}

          {/* 댓글 */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <CommentSection projectId={project.id} />
          </div>
        </div>

        <div className="space-y-4">
          {/* 좋아요 */}
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 text-center">
            <button
              onClick={() => { if (!me) { alert('로그인이 필요합니다.'); return } likeMutation.mutate() }}
              className="flex flex-col items-center gap-1 w-full hover:opacity-80"
            >
              <span className="text-3xl">❤️</span>
              <span className="text-2xl font-bold text-gray-800">{project.likeCount}</span>
              <span className="text-xs text-gray-400">좋아요</span>
            </button>
          </div>

          {/* 기술스택 */}
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <h3 className="font-semibold text-gray-800 mb-3 text-sm">기술 스택</h3>
            <div className="flex flex-wrap gap-2">
              {project.techStacks.map(ts => <Badge key={ts} variant="primary">{ts}</Badge>)}
            </div>
          </div>

          {/* 제작 기간 */}
          {(project.startDate || project.endDate) && (
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <h3 className="font-semibold text-gray-800 mb-2 text-sm">제작 기간</h3>
              <p className="text-sm text-gray-600">{project.startDate} ~ {project.endDate || '진행 중'}</p>
            </div>
          )}

          {/* 팀원 */}
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <h3 className="font-semibold text-gray-800 mb-3 text-sm">팀원</h3>
            <div className="space-y-3">
              {project.members.map(member => (
                <div key={member.userId} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-xs font-bold text-primary-700">
                    {member.nickname[0]}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      {member.userId
                        ? <Link to={`/profile/${member.userId}`} className="text-sm font-medium hover:text-primary-600">{member.nickname}</Link>
                        : <span className="text-sm font-medium text-gray-700">{member.nickname}</span>}
                      {member.role === 'LEADER' && <Badge variant="warning" size="sm">리더</Badge>}
                    </div>
                    {member.email && <p className="text-xs text-gray-400">{member.email}</p>}
                    <p className="text-xs text-gray-500">{member.part}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 라이트박스 */}
      {lightbox && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <img src={lightbox} alt="확대" className="max-w-full max-h-full rounded-xl object-contain" />
          <button className="absolute top-4 right-4 text-white text-3xl hover:text-gray-300">✕</button>
        </div>
      )}
    </div>
  )
}
