package com.proshow.domain.recruit.dto;

import com.proshow.domain.recruit.entity.RecruitRequest;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class RecruitRequestResponse {
    private Long id;
    private RecruitSummary recruit;
    private UserSummary sender;
    private UserSummary receiver;
    private String message;
    private String status;
    private LocalDateTime createdAt;

    @Getter @Builder
    public static class RecruitSummary {
        private Long id;
        private String title;
    }

    @Getter @Builder
    public static class UserSummary {
        private Long id;
        private String nickname;
        private String email;
        private String profileImageUrl;
    }

    public static RecruitRequestResponse from(RecruitRequest req) {
        return RecruitRequestResponse.builder()
                .id(req.getId())
                .recruit(RecruitSummary.builder()
                        .id(req.getRecruit().getId())
                        .title(req.getRecruit().getTitle())
                        .build())
                .sender(UserSummary.builder()
                        .id(req.getSender().getId())
                        .nickname(req.getSender().getNickname())
                        .email(req.getSender().getEmail())
                        .profileImageUrl(req.getSender().getProfileImageUrl())
                        .build())
                .receiver(UserSummary.builder()
                        .id(req.getReceiver().getId())
                        .nickname(req.getReceiver().getNickname())
                        .email(req.getReceiver().getEmail())
                        .profileImageUrl(req.getReceiver().getProfileImageUrl())
                        .build())
                .message(req.getMessage())
                .status(req.getStatus().name())
                .createdAt(req.getCreatedAt())
                .build();
    }
}
