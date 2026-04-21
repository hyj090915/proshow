package com.proshow.domain.comment.service;

import com.proshow.domain.comment.dto.CommentCreateRequest;
import com.proshow.domain.comment.dto.CommentResponse;
import com.proshow.domain.comment.entity.Comment;
import com.proshow.domain.comment.repository.CommentRepository;
import com.proshow.domain.project.entity.Project;
import com.proshow.domain.project.repository.ProjectRepository;
import com.proshow.domain.user.entity.User;
import com.proshow.domain.user.repository.UserRepository;
import com.proshow.global.exception.CustomException;
import com.proshow.global.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class CommentService {

    private final CommentRepository commentRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<CommentResponse> getComments(Long projectId) {
        return commentRepository.findByProjectIdOrderByCreatedAtAsc(projectId)
                .stream().map(CommentResponse::from).collect(Collectors.toList());
    }

    public CommentResponse createComment(Long projectId, Long userId, CommentCreateRequest req) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        Comment comment = Comment.builder()
                .project(project)
                .user(user)
                .content(req.getContent())
                .build();
        return CommentResponse.from(commentRepository.save(comment));
    }

    public void deleteComment(Long projectId, Long commentId, Long userId) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        if (!comment.getProject().getId().equals(projectId)) {
            throw new CustomException(ErrorCode.NOT_FOUND);
        }
        if (!comment.getUser().getId().equals(userId)) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
        commentRepository.delete(comment);
    }
}
