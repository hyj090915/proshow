package com.proshow.domain.comment.dto;

import com.proshow.domain.comment.entity.Comment;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class CommentResponse {
    private Long id;
    private UserSummary user;
    private String content;
    private LocalDateTime createdAt;

    @Getter @Builder
    public static class UserSummary {
        private Long id;
        private String nickname;
        private String email;
        private String profileImageUrl;
    }

    public static CommentResponse from(Comment comment) {
        return CommentResponse.builder()
                .id(comment.getId())
                .user(UserSummary.builder()
                        .id(comment.getUser().getId())
                        .nickname(comment.getUser().getNickname())
                        .email(comment.getUser().getEmail())
                        .profileImageUrl(comment.getUser().getProfileImageUrl())
                        .build())
                .content(comment.getContent())
                .createdAt(comment.getCreatedAt())
                .build();
    }
}
