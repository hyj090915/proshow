import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMe, useLogout } from '../../hooks/useAuth'

export default function Header() {
  const { data: me } = useMe()
  const logout = useLogout()
  const navigate = useNavigate()
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchInput, setSearchInput] = useState('')

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchInput.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchInput.trim())}`)
      setSearchOpen(false)
      setSearchInput('')
    }
  }

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-primary-600 flex-shrink-0">
          ProShow
        </Link>

        {searchOpen ? (
          <form onSubmit={handleSearch} className="flex-1 mx-4 flex gap-2">
            <input
              autoFocus
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              placeholder="닉네임 또는 이메일 검색"
              className="flex-1 border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <button type="submit" className="text-sm bg-primary-600 text-white px-3 py-1.5 rounded-lg hover:bg-primary-700">검색</button>
            <button type="button" onClick={() => setSearchOpen(false)} className="text-sm text-gray-400 hover:text-gray-600 px-1">✕</button>
          </form>
        ) : (
          <nav className="flex items-center gap-5">
            <Link to="/" className="text-sm text-gray-600 hover:text-primary-600">프로젝트</Link>
            <Link to="/recruit" className="text-sm text-gray-600 hover:text-primary-600">팀 빌딩</Link>
            <Link to="/competitions" className="text-sm text-gray-600 hover:text-indigo-600 font-medium">대회</Link>
            <button
              onClick={() => setSearchOpen(true)}
              className="text-sm text-gray-600 hover:text-primary-600"
              title="유저 검색"
            >
              🔍
            </button>
            {me ? (
              <>
                <Link to="/conversations" className="text-sm text-gray-600 hover:text-primary-600">대화</Link>
                <Link to="/workspace" className="text-sm text-gray-600 hover:text-primary-600">팀 프로젝트</Link>
                <Link to="/requests" className="text-sm text-gray-600 hover:text-primary-600">요청함</Link>
                <Link to="/mypage" className="text-sm text-gray-600 hover:text-primary-600">마이페이지</Link>
                {(me.role === 'ADMIN' || me.role === 'SUPER_ADMIN') && (
                  <Link to="/admin" className="text-sm text-purple-600 hover:text-purple-700 font-medium">관리자</Link>
                )}
                <button
                  onClick={() => logout.mutate()}
                  className="text-sm text-gray-500 hover:text-red-500"
                >
                  로그아웃
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm text-gray-600 hover:text-primary-600">로그인</Link>
                <Link
                  to="/register"
                  className="text-sm bg-primary-600 text-white px-4 py-1.5 rounded-lg hover:bg-primary-700"
                >
                  회원가입
                </Link>
              </>
            )}
          </nav>
        )}
      </div>
    </header>
  )
}
