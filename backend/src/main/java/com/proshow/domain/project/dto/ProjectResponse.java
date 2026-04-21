package com.proshow.domain.project.dto;

import com.proshow.domain.project.entity.Project;
import com.proshow.domain.project.entity.ProjectMember;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Getter
@Builder
public class ProjectResponse {
    private Long id;
    private AuthorSummary author;
    private String title;
    private String description;
    private String thumbnailUrl;
    private String deployUrl;
    private String githubUrl;
    private String videoUrl;
    private List<String> images;
    private String type;
    private List<String> techStacks;
    private List<MemberResponse> members;
    private int likeCount;
    private LocalDate startDate;
    private LocalDate endDate;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @Getter @Builder
    public static class AuthorSummary {
        private Long id;
        private String nickname;
        private String email;
        private String profileImageUrl;
    }

    @Getter @Builder
    public static class MemberResponse {
        private Long userId;        // null이면 비등록 팀원
        private String nickname;    // 등록 유저 닉네임 또는 비등록 displayName
        private String email;
        private String role;
        private String part;
    }

    public static ProjectResponse from(Project project) {
        return ProjectResponse.builder()
                .id(project.getId())
                .author(AuthorSummary.builder()
                        .id(project.getAuthor().getId())
                        .nickname(project.getAuthor().getNickname())
                        .email(project.getAuthor().getEmail())
                        .profileImageUrl(project.getAuthor().getProfileImageUrl())
                        .build())
                .title(project.getTitle())
                .description(project.getDescription())
                .thumbnailUrl(project.getThumbnailUrl())
                .deployUrl(project.getDeployUrl())
                .githubUrl(project.getGithubUrl())
                .videoUrl(project.getVideoUrl())
                .images(project.getImages().stream().map(img -> img.getUrl()).collect(Collectors.toList()))
                .type(project.getType().name())
                .techStacks(project.getTechStacks().stream().map(ts -> ts.getName()).collect(Collectors.toList()))
                .members(project.getMembers().stream().map(m -> MemberResponse.builder()
                        .userId(m.getUser() != null ? m.getUser().getId() : null)
                        .nickname(m.getUser() != null ? m.getUser().getNickname() : m.getDisplayName())
                        .email(m.getUser() != null ? m.getUser().getEmail() : null)
                        .role(m.getRole().name())
                        .part(m.getPart())
                        .build()).collect(Collectors.toList()))
                .likeCount(project.getLikeCount())
                .startDate(project.getStartDate())
                .endDate(project.getEndDate())
                .createdAt(project.getCreatedAt())
                .updatedAt(project.getUpdatedAt())
                .build();
    }
}
