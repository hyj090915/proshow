package com.proshow.domain.project.dto;

import com.proshow.domain.project.entity.Project;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Getter
@Builder
public class ProjectSummaryResponse {
    private Long id;
    private String title;
    private String description;
    private String thumbnailUrl;
    private List<String> techStacks;
    private int likeCount;
    private String type;
    private AuthorSummary author;
    private LocalDateTime createdAt;

    @Getter @Builder
    public static class AuthorSummary {
        private Long id;
        private String nickname;
        private String email;
        private String profileImageUrl;
    }

    public static ProjectSummaryResponse from(Project project) {
        return ProjectSummaryResponse.builder()
                .id(project.getId())
                .title(project.getTitle())
                .description(project.getDescription())
                .thumbnailUrl(project.getThumbnailUrl())
                .techStacks(project.getTechStacks().stream().map(ts -> ts.getName()).collect(Collectors.toList()))
                .likeCount(project.getLikeCount())
                .type(project.getType().name())
                .author(AuthorSummary.builder()
                        .id(project.getAuthor().getId())
                        .nickname(project.getAuthor().getNickname())
                        .email(project.getAuthor().getEmail())
                        .profileImageUrl(project.getAuthor().getProfileImageUrl())
                        .build())
                .createdAt(project.getCreatedAt())
                .build();
    }
}
