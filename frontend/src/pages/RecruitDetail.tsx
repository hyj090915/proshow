import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { recruitsApi } from '../api/recruits'
import { workspaceApi } from '../api/workspace'
import { useMe } from '../hooks/useAuth'
import Badge from '../components/common/Badge'
import Modal from '../components/common/Modal'
import type { Recruit } from '../types'

export default function RecruitDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: me } = useMe()
  const [requestModal, setRequestModal] = useState(false)
  const [message, setMessage] = useState('')
  const [receiverId, setReceiverId] = useState<number | null>(null)

  const { data: recruit } = useQuery<Recruit>({
    queryKey: ['recruit', id],
    queryFn: () => recruitsApi.getById(Number(id)).then(r => r.data),
    enabled: !!id,
  })

  const closeMutation = useMutation({
    mutationFn: () => recruitsApi.close(Number(id)),
    onSuccess: () => navigate('/recruit'),
  })

  const deleteMutation = useMutation({
    mutationFn: () => recruitsApi.delete(Number(id)),
    onSuccess: () => navigate('/recruit'),
  })

  const requestMutation = useMutation({
    mutationFn: () => recruitsApi.sendRequest(Number(id), { receiverId: receiverId!, message }),
    onSuccess: () => {
      setRequestModal(false)
      setMessage('')
      alert('요청을 보냈습니다!')
    },
    onError: (e: any) => alert(e.response?.data?.message || '요청 전송에 실패했습니다.'),
  })

  const { data: workspace } = useQuery({
    queryKey: ['recruit-workspace', id],
    queryFn: () => workspaceApi.getMyWorkspaces().then(r => r.data),
    enabled: !!me,
    select: (workspaces) => workspaces.find(w => (w as any).recruitId === Number(id)),
  })

  const createWorkspaceMutation = useMutation({
    mutationFn: () => workspaceApi.createFromRecruit(Number(id)),
    onSuccess: (res) => navigate(`/workspace/${res.data.id}`),
    onError: (e: any) => alert(e.response?.data?.message || '팀 만들기에 실패했습니다.'),
  })

  if (!recruit) return <div className="flex justify-center py-16"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" /></div>

  const isAuthor = me?.id === recruit.author.id

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
        <div className="flex items-start justify-between mb-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold text-gray-900">{recruit.title}</h1>
              <Badge variant={recruit.status === 'OPEN' ? 'success' : 'danger'} size="md">
                {recruit.status === 'OPEN' ? '모집 중' : '마감'}
              </Badge>
            </div>
            <p className="text-sm text-gray-400">{new Date(recruit.createdAt).toLocaleDateString()}</p>
          </div>
          {isAuthor && (
            <div className="flex gap-2">
              {recruit.status === 'OPEN' && (
                <>
                  <button
                    onClick={() => { if (confirm('모집을 마감하시겠습니까?')) closeMutation.mutate() }}
                    className="px-4 py-2 bg-yellow-50 text-yellow-700 border border-yellow-200 rounded-lg text-sm"
                  >
                    마감
                  </button>
                  <button
                    onClick={() => { if (confirm('팀을 만들고 워크스페이스로 이동하시겠습니까?')) createWorkspaceMutation.mutate() }}
                    disabled={createWorkspaceMutation.isPending}
                    className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700 disabled:opacity-50"
                  >
                    {createWorkspaceMutation.isPending ? '생성 중...' : '팀 만들기'}
                  </button>
                </>
              )}
              {recruit.status === 'CLOSED' && (
                <Link
                  to="/workspace"
                  className="px-4 py-2 bg-primary-50 text-primary-700 border border-primary-200 rounded-lg text-sm"
                >
                  팀 프로젝트 보기
                </Link>
              )}
              <button
                onClick={() => { if (confirm('삭제하시겠습니까?')) deleteMutation.mutate() }}
                className="px-4 py-2 bg-red-50 text-red-600 border border-red-200 rounded-lg text-sm"
              >
                삭제
              </button>
            </div>
          )}
        </div>

        {recruit.ideaSummary && (
          <div className="bg-primary-50 rounded-xl p-4 mb-6">
            <p className="text-primary-800 text-sm font-medium">💡 {recruit.ideaSummary}</p>
          </div>
        )}

        <div className="prose max-w-none mb-6">
          <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{recruit.description}</p>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-2">모집 인원</h3>
            <p className="text-gray-600">{recruit.headcount}명</p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-2">원하는 역할</h3>
            <div className="flex flex-wrap gap-2">
              {recruit.wantedParts.map(p => <Badge key={p} variant="primary">{p}</Badge>)}
            </div>
          </div>
        </div>

        <div className="mb-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">기술 스택</h3>
          <div className="flex flex-wrap gap-2">
            {recruit.techStacks.map(ts => <Badge key={ts}>{ts}</Badge>)}
          </div>
        </div>

        <div className="border-t border-gray-100 pt-6 flex items-center justify-between">
          <Link to={`/profile/${recruit.author.id}`} className="hover:opacity-80 transition">
            <p className="text-sm font-medium text-gray-800 hover:text-primary-600">{recruit.author.nickname}</p>
            <p className="text-sm text-gray-400">{recruit.author.email}</p>
          </Link>
          {!isAuthor && me && recruit.status === 'OPEN' && (
            <button
              onClick={() => { setReceiverId(recruit.author.id); setRequestModal(true) }}
              className="bg-primary-600 text-white px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-primary-700"
            >
              참여 요청하기
            </button>
          )}
          {!me && (
            <a href="/login" className="bg-primary-600 text-white px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-primary-700">
              로그인 후 요청하기
            </a>
          )}
        </div>
      </div>

      <Modal isOpen={requestModal} onClose={() => setRequestModal(false)} title="참여 요청 보내기">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">자기소개 메시지</label>
            <textarea
              value={message}
              onChange={e => setMessage(e.target.value)}
              rows={4}
              placeholder="간단한 자기소개와 지원 동기를 작성해주세요."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setRequestModal(false)}
              className="flex-1 border border-gray-300 text-gray-600 py-2.5 rounded-lg text-sm"
            >
              취소
            </button>
            <button
              onClick={() => requestMutation.mutate()}
              disabled={!message.trim() || requestMutation.isPending}
              className="flex-1 bg-primary-600 text-white py-2.5 rounded-lg text-sm hover:bg-primary-700 disabled:opacity-50"
            >
              {requestMutation.isPending ? '전송 중...' : '요청 보내기'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
