import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { usersApi } from '../api/users'
import type { User } from '../types'

export default function UserSearch() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const q = searchParams.get('q') || ''
  const [input, setInput] = useState(q)

  const { data: results = [], isLoading } = useQuery<User[]>({
    queryKey: ['users', 'search', q],
    queryFn: () => usersApi.searchUsers(q).then(r => r.data),
    enabled: q.trim().length > 0,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (input.trim()) setSearchParams({ q: input.trim() })
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">유저 검색</h1>

      <form onSubmit={handleSubmit} className="flex gap-2 mb-8">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="닉네임 또는 이메일로 검색"
          className="flex-1 border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary-500"
          autoFocus
        />
        <button
          type="submit"
          className="bg-primary-600 text-white px-5 py-2.5 rounded-lg hover:bg-primary-700 font-medium"
        >
          검색
        </button>
      </form>

      {q && (
        <div>
          {isLoading ? (
            <div className="flex justify-center py-10">
              <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" />
            </div>
          ) : results.length === 0 ? (
            <p className="text-center text-gray-400 py-10">검색 결과가 없습니다.</p>
          ) : (
            <ul className="space-y-3">
              {results.map(user => (
                <li
                  key={user.id}
                  onClick={() => navigate(`/profile/${user.id}`)}
                  className="flex items-center gap-4 bg-white rounded-xl p-4 border border-gray-100 shadow-sm cursor-pointer hover:border-primary-300 hover:shadow-md transition"
                >
                  <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center text-xl font-bold text-primary-700 flex-shrink-0 overflow-hidden">
                    {user.profileImageUrl ? (
                      <img src={user.profileImageUrl} alt={user.nickname} className="w-full h-full object-cover" />
                    ) : (
                      user.nickname[0]
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900">{user.nickname}</p>
                    <p className="text-sm text-gray-400 truncate">{user.email}</p>
                    {user.bio && <p className="text-sm text-gray-500 truncate mt-0.5">{user.bio}</p>}
                  </div>
                  {user.techStacks.length > 0 && (
                    <div className="hidden sm:flex gap-1 flex-shrink-0">
                      {user.techStacks.slice(0, 2).map(ts => (
                        <span key={ts} className="text-xs bg-primary-50 text-primary-700 px-2 py-0.5 rounded-full">{ts}</span>
                      ))}
                      {user.techStacks.length > 2 && (
                        <span className="text-xs text-gray-400">+{user.techStacks.length - 2}</span>
                      )}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
