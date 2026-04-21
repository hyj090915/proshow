import { Link } from 'react-router-dom'
import type { ProjectSummary } from '../../types'
import Badge from '../common/Badge'

interface ProjectCardProps {
  project: ProjectSummary
}

export default function ProjectCard({ project }: ProjectCardProps) {
  return (
    <Link to={`/projects/${project.id}`} className="block bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow border border-gray-100 overflow-hidden">
      <div className="aspect-video bg-gray-100 overflow-hidden">
        {project.thumbnailUrl ? (
          <img src={project.thumbnailUrl} alt={project.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100">
            <span className="text-4xl">🚀</span>
          </div>
        )}
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-semibold text-gray-900 line-clamp-1">{project.title}</h3>
          <Badge variant={project.type === 'TEAM' ? 'primary' : 'default'} size="sm">
            {project.type}
          </Badge>
        </div>
        <p className="text-sm text-gray-500 line-clamp-2 mb-3">{project.description}</p>
        <div className="flex flex-wrap gap-1 mb-3">
          {project.techStacks.slice(0, 3).map(ts => (
            <Badge key={ts} size="sm">{ts}</Badge>
          ))}
          {project.techStacks.length > 3 && (
            <Badge size="sm">+{project.techStacks.length - 3}</Badge>
          )}
        </div>
        <div className="flex items-center justify-between text-xs text-gray-400">
          <span>{project.author.nickname}</span>
          <span>❤️ {project.likeCount}</span>
        </div>
      </div>
    </Link>
  )
}
