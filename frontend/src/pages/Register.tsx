import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useMutation } from '@tanstack/react-query'
import { authApi } from '../api/auth'

interface FormData {
  email: string
  password: string
  passwordConfirm: string
  nickname: string
}

export default function Register() {
  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormData>()
  const [done, setDone] = useState(false)

  const registerMutation = useMutation({
    mutationFn: (data: FormData) => authApi.register({ email: data.email, password: data.password, nickname: data.nickname }),
    onSuccess: () => setDone(true),
    onError: (e: any) => alert(e.response?.data?.message || '회원가입에 실패했습니다.'),
  })

  const email = watch('email', '')
  const isValidDomain = email.endsWith('@sc.gyo6.net')

  if (done) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 w-full max-w-sm text-center">
          <div className="text-5xl mb-4">📧</div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">인증 메일을 보냈습니다!</h2>
          <p className="text-gray-500 text-sm mb-6">메일함을 확인하여 이메일 인증을 완료해주세요.</p>
          <Link to="/login" className="inline-block bg-primary-600 text-white px-6 py-3 rounded-xl text-sm hover:bg-primary-700">
            로그인하러 가기
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 w-full max-w-sm">
        <div className="text-center mb-8">
          <Link to="/" className="text-2xl font-bold text-primary-600">ProShow</Link>
          <p className="text-gray-400 text-sm mt-1">회원가입</p>
        </div>
        <form onSubmit={handleSubmit(data => registerMutation.mutate(data))} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">학교 이메일</label>
            <input
              {...register('email', { required: true })}
              type="email"
              placeholder="2025sw14@sc.gyo6.net"
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            {email && (
              <p className={`text-xs mt-1 ${isValidDomain ? 'text-green-600' : 'text-red-500'}`}>
                {isValidDomain ? '✓ 유효한 학교 이메일입니다.' : '✗ @sc.gyo6.net 이메일만 가입 가능합니다.'}
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">비밀번호 <span className="text-gray-400 font-normal">(8자 이상, 영문+숫자)</span></label>
            <input
              {...register('password', { required: true, minLength: 8 })}
              type="password"
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">비밀번호 확인</label>
            <input
              {...register('passwordConfirm', {
                required: true,
                validate: val => val === watch('password') || '비밀번호가 일치하지 않습니다.'
              })}
              type="password"
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            {errors.passwordConfirm && <p className="text-red-500 text-xs mt-1">{errors.passwordConfirm.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">닉네임</label>
            <input
              {...register('nickname', { required: true })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="사용할 닉네임"
            />
          </div>
          <button
            type="submit"
            disabled={registerMutation.isPending || !isValidDomain}
            className="w-full bg-primary-600 text-white py-3 rounded-xl hover:bg-primary-700 disabled:opacity-50 font-medium"
          >
            {registerMutation.isPending ? '가입 중...' : '회원가입'}
          </button>
        </form>
        <p className="text-center text-sm text-gray-500 mt-6">
          이미 계정이 있으신가요?{' '}
          <Link to="/login" className="text-primary-600 hover:underline font-medium">로그인</Link>
        </p>
      </div>
    </div>
  )
}
