export interface User {
  id: number
  email: string
  nickname: string
  bio?: string
  profileImageUrl?: string
  techStacks: string[]
  grade?: number
  classNum?: number
  role: string
  createdAt: string
}

export interface UserSummary {
  id: number
  nickname: string
  email: string
  profileImageUrl?: string
}

export interface Project {
  id: number
  author: UserSummary
  title: string
  description: string
  thumbnailUrl?: string
  deployUrl?: string
  githubUrl?: string
  videoUrl?: string
  images: string[]
  type: 'SOLO' | 'TEAM'
  techStacks: string[]
  members: ProjectMember[]
  likeCount: number
  startDate?: string
  endDate?: string
  createdAt: string
  updatedAt: string
}

export interface ProjectSummary {
  id: number
  title: string
  description: string
  thumbnailUrl?: string
  techStacks: string[]
  likeCount: number
  type: 'SOLO' | 'TEAM'
  author: UserSummary
  createdAt: string
}

export interface ProjectMember {
  userId?: number   // null이면 비등록 팀원
  nickname: string
  email?: string
  role: 'LEADER' | 'MEMBER'
  part: string
}

export interface Recruit {
  id: number
  author: UserSummary
  title: string
  description: string
  ideaSummary?: string
  wantedParts: string[]
  techStacks: string[]
  headcount: number
  status: 'OPEN' | 'CLOSED'
  createdAt: string
}

export interface RecruitRequest {
  id: number
  recruit: { id: number; title: string }
  sender: UserSummary
  receiver: UserSummary
  message?: string
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED'
  createdAt: string
}

export interface Comment {
  id: number
  user: UserSummary
  content: string
  createdAt: string
}

export interface PageResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
}

export const TECH_STACK_LIST = [
  'Java', 'Spring Boot', 'Spring Security', 'JPA', 'MySQL', 'PostgreSQL', 'MongoDB',
  'Python', 'Django', 'FastAPI', 'Node.js', 'Express',
  'React', 'Vue', 'Next.js', 'TypeScript', 'JavaScript', 'HTML/CSS', 'Tailwind CSS',
  'Docker', 'Kubernetes', 'AWS', 'GCP', 'Vercel', 'Render',
  'Git', 'GitHub', 'Figma', 'Kotlin', 'Swift', 'Flutter', 'Unity',
  'TensorFlow', 'PyTorch', 'OpenCV', 'C', 'C++', 'Rust', 'Go'
]

export interface Competition {
  id: number
  title: string
  description: string
  type: 'INTERNAL' | 'EXTERNAL'
  organizer?: string
  applyUrl?: string
  prize?: string
  registrationDeadline?: string
  competitionStartDate?: string
  competitionEndDate?: string
  maxTeamSize: number
  minTeamSize: number
  status: 'UPCOMING' | 'OPEN' | 'CLOSED'
  imageUrl?: string
  createdBy: { id: number; nickname: string; email: string }
  createdAt: string
  teamCount: number
}

export interface CompetitionTeam {
  id: number
  competitionId: number
  competitionTitle: string
  leader: { id: number; nickname: string; email: string; profileImageUrl?: string }
  name: string
  description?: string
  headcount: number
  currentCount: number
  status: 'RECRUITING' | 'FULL' | 'CLOSED'
  wantedParts: string[]
  techStacks: string[]
  members: CompetitionTeamMember[]
  createdAt: string
}

export interface CompetitionTeamMember {
  userId: number
  nickname: string
  email: string
  profileImageUrl?: string
  role: 'LEADER' | 'MEMBER'
  part: string
}

export interface CompetitionTeamRequest {
  id: number
  team: { id: number; name: string; competitionId: number; competitionTitle: string }
  sender: UserSummary
  receiver: UserSummary
  message?: string
  part?: string
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED'
  createdAt: string
}
