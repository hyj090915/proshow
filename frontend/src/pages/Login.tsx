import { useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useLogin } from '../hooks/useAuth'

interface FormData {
  email: string
  password: string
}

export default function Login() {
  const navigate = useNavigate()
  const { register, handleSubmit } = useForm<FormData>()
  const loginMutation = useLogin()

  const onSubmit = (data: FormData) => {
    loginMutation.mutate(data, {
      onSuccess: () => navigate('/'),
      onError: (e: any) => alert(e.response?.data?.message || '로그인에 실패했습니다.'),
    })
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 w-full max-w-sm">
        <div className="text-center mb-8">
          <Link to="/" className="text-2xl font-bold text-primary-600">ProShow</Link>
          <p className="text-gray-400 text-sm mt-1">경북소마고 프로젝트 플랫폼</p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">이메일</label>
            <input
              {...register('email', { required: true })}
              type="email"
              placeholder="2025sw14@sc.gyo6.net"
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">비밀번호</label>
            <input
              {...register('password', { required: true })}
              type="password"
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <button
            type="submit"
            disabled={loginMutation.isPending}
            className="w-full bg-primary-600 text-white py-3 rounded-xl hover:bg-primary-700 disabled:opacity-50 font-medium"
          >
            {loginMutation.isPending ? '로그인 중...' : '로그인'}
          </button>
        </form>
        <p className="text-center text-sm text-gray-500 mt-6">
          계정이 없으신가요?{' '}
          <Link to="/register" className="text-primary-600 hover:underline font-medium">회원가입</Link>
        </p>
      </div>
    </div>
  )
}
