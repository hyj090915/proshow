package com.proshow.domain.like.service;

import com.proshow.domain.like.entity.ProjectLike;
import com.proshow.domain.like.repository.ProjectLikeRepository;
import com.proshow.domain.project.entity.Project;
import com.proshow.domain.project.repository.ProjectRepository;
import com.proshow.domain.user.entity.User;
import com.proshow.domain.user.repository.UserRepository;
import com.proshow.global.exception.CustomException;
import com.proshow.global.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional
public class LikeService {

    private final ProjectLikeRepository projectLikeRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;

    public Map<String, Object> toggleLike(Long projectId, Long userId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));

        Optional<ProjectLike> existing = projectLikeRepository.findByUserIdAndProjectId(userId, projectId);
        boolean liked;
        if (existing.isPresent()) {
            projectLikeRepository.delete(existing.get());
            project.setLikeCount(project.getLikeCount() - 1);
            liked = false;
        } else {
            ProjectLike like = ProjectLike.builder().user(user).project(project).build();
            projectLikeRepository.save(like);
            project.setLikeCount(project.getLikeCount() + 1);
            liked = true;
        }
        return Map.of("liked", liked, "likeCount", project.getLikeCount());
    }
}
