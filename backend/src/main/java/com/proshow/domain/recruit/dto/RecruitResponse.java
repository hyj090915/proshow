package com.proshow.domain.recruit.dto;

import com.proshow.domain.recruit.entity.Recruit;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Getter
@Builder
public class RecruitResponse {
    private Long id;
    private AuthorSummary author;
    private String title;
    private String description;
    private String ideaSummary;
    private List<String> wantedParts;
    private List<String> techStacks;
    private int headcount;
    private String status;
    private LocalDateTime createdAt;

    @Getter @Builder
    public static class AuthorSummary {
        private Long id;
        private String nickname;
        private String email;
        private String profileImageUrl;
    }

    public static RecruitResponse from(Recruit recruit) {
        return RecruitResponse.builder()
                .id(recruit.getId())
                .author(AuthorSummary.builder()
                        .id(recruit.getAuthor().getId())
                        .nickname(recruit.getAuthor().getNickname())
                        .email(recruit.getAuthor().getEmail())
                        .profileImageUrl(recruit.getAuthor().getProfileImageUrl())
                        .build())
                .title(recruit.getTitle())
                .description(recruit.getDescription())
                .ideaSummary(recruit.getIdeaSummary())
                .wantedParts(recruit.getWantedParts().stream().map(wp -> wp.getPart()).collect(Collectors.toList()))
                .techStacks(recruit.getTechStacks().stream().map(ts -> ts.getName()).collect(Collectors.toList()))
                .headcount(recruit.getHeadcount())
                .status(recruit.getStatus().name())
                .createdAt(recruit.getCreatedAt())
                .build();
    }
}
