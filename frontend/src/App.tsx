import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/layout/Layout'
import Home from './pages/Home'
import ProjectDetail from './pages/ProjectDetail'
import ProjectNew from './pages/ProjectNew'
import ProjectEdit from './pages/ProjectEdit'
import RecruitList from './pages/RecruitList'
import RecruitDetail from './pages/RecruitDetail'
import RecruitNew from './pages/RecruitNew'
import Profile from './pages/Profile'
import MyPage from './pages/MyPage'
import Requests from './pages/Requests'
import Login from './pages/Login'
import Register from './pages/Register'
import Verify from './pages/Verify'
import UserSearch from './pages/UserSearch'
import Conversations from './pages/Conversations'
import Chat from './pages/Chat'
import ProjectChat from './pages/ProjectChat'
import WorkspaceList from './pages/WorkspaceList'
import WorkspaceDetail from './pages/WorkspaceDetail'
import Admin from './pages/Admin'
import CompetitionList from './pages/CompetitionList'
import CompetitionDetail from './pages/CompetitionDetail'
import CompetitionNew from './pages/CompetitionNew'
import CompetitionTeamNew from './pages/CompetitionTeamNew'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="projects/new" element={<ProjectNew />} />
          <Route path="projects/:id" element={<ProjectDetail />} />
          <Route path="projects/:id/edit" element={<ProjectEdit />} />
          <Route path="recruit" element={<RecruitList />} />
          <Route path="recruit/new" element={<RecruitNew />} />
          <Route path="recruit/:id" element={<RecruitDetail />} />
          <Route path="profile/:id" element={<Profile />} />
          <Route path="mypage" element={<MyPage />} />
          <Route path="requests" element={<Requests />} />
          <Route path="search" element={<UserSearch />} />
          <Route path="conversations" element={<Conversations />} />
          <Route path="chat/:id" element={<Chat />} />
          <Route path="projects/:id/chat" element={<ProjectChat />} />
          <Route path="workspace" element={<WorkspaceList />} />
          <Route path="workspace/:id" element={<WorkspaceDetail />} />
          <Route path="admin" element={<Admin />} />
          <Route path="competitions" element={<CompetitionList />} />
          <Route path="competitions/new" element={<CompetitionNew />} />
          <Route path="competitions/:id" element={<CompetitionDetail />} />
          <Route path="competitions/:id/edit" element={<CompetitionNew />} />
          <Route path="competitions/:id/teams/new" element={<CompetitionTeamNew />} />
        </Route>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify" element={<Verify />} />
      </Routes>
    </BrowserRouter>
  )
}
