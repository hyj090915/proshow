import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { projectsApi } from '../../api/projects'
import { useMe } from '../../hooks/useAuth'
import type { Comment } from '../../types'

interface CommentSectionProps {
  projectId: number
}

export default function CommentSection({ projectId }: CommentSectionProps) {
  const { data: me } = useMe()
  const queryClient = useQueryClient()
  const [content, setContent] = useState('')

  const { data: comments = [] } = useQuery<Comment[]>({
    queryKey: ['comments', projectId],
    queryFn: () => projectsApi.getComments(projectId).then(r => r.data),
  })

  const createMutation = useMutation({
    mutationFn: (text: string) => projectsApi.createComment(projectId, text),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', projectId] })
      setContent('')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (commentId: number) => projectsApi.deleteComment(projectId, commentId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['comments', projectId] }),
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (content.trim()) createMutation.mutate(content)
  }

  return (
    <div>
      <h3 className="font-semibold text-gray-800 mb-4">댓글 {comments.length}개</h3>
      <div className="space-y-4 mb-6">
        {comments.map(comment => (
          <div key={comment.id} className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-xs font-bold text-primary-700 flex-shrink-0">
              {comment.user.nickname[0]}
            </div>
            <div className="flex-1">
              <div className="flex items-baseline gap-2">
                <span className="font-medium text-sm">{comment.user.nickname}</span>
                <span className="text-xs text-gray-400">{comment.user.email}</span>
                <span className="text-xs text-gray-400 ml-auto">
                  {new Date(comment.createdAt).toLocaleDateString()}
                </span>
                {me?.id === comment.user.id && (
                  <button
                    onClick={() => deleteMutation.mutate(comment.id)}
                    className="text-xs text-red-400 hover:text-red-600"
                  >
                    삭제
                  </button>
                )}
              </div>
              <p className="text-sm text-gray-700 mt-1">{comment.content}</p>
            </div>
          </div>
        ))}
        {comments.length === 0 && (
          <p className="text-sm text-gray-400 text-center py-4">첫 번째 댓글을 남겨보세요!</p>
        )}
      </div>
      {me ? (
        <form onSubmit={handleSubmit} className="flex gap-3">
          <input
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder="댓글을 입력하세요..."
            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          <button
            type="submit"
            disabled={!content.trim() || createMutation.isPending}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700 disabled:opacity-50"
          >
            등록
          </button>
        </form>
      ) : (
        <p className="text-sm text-gray-400 text-center py-2">
          댓글을 남기려면 <a href="/login" className="text-primary-600 hover:underline">로그인</a>이 필요합니다.
        </p>
      )}
    </div>
  )
}
