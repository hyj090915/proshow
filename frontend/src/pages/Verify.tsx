import { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { authApi } from '../api/auth'

export default function Verify() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')

  useEffect(() => {
    if (!token) { setStatus('error'); return }
    authApi.verify(token)
      .then(() => setStatus('success'))
      .catch(() => setStatus('error'))
  }, [token])

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 w-full max-w-sm text-center">
        {status === 'loading' && (
          <>
            <div className="animate-spin w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full mx-auto mb-4" />
            <p className="text-gray-500">이메일 인증 중...</p>
          </>
        )}
        {status === 'success' && (
          <>
            <div className="text-5xl mb-4">✅</div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">인증 완료!</h2>
            <p className="text-gray-500 text-sm mb-6">이메일 인증이 완료되었습니다. 로그인해주세요.</p>
            <Link to="/login" className="inline-block bg-primary-600 text-white px-6 py-3 rounded-xl text-sm hover:bg-primary-700">
              로그인하러 가기
            </Link>
          </>
        )}
        {status === 'error' && (
          <>
            <div className="text-5xl mb-4">❌</div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">만료된 링크입니다</h2>
            <p className="text-gray-500 text-sm mb-6">인증 링크가 만료되었거나 유효하지 않습니다.</p>
            <Link to="/register" className="inline-block bg-primary-600 text-white px-6 py-3 rounded-xl text-sm hover:bg-primary-700">
              다시 회원가입
            </Link>
          </>
        )}
      </div>
    </div>
  )
}
