package com.proshow.domain.competition.dto;

import com.proshow.domain.competition.entity.CompetitionTeamRequest;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class CompetitionTeamRequestResponse {

    private Long id;
    private TeamSummary team;
    private UserSummary sender;
    private UserSummary receiver;
    private String message;
    private String part;
    private String status;
    private LocalDateTime createdAt;

    @Getter @Builder
    public static class TeamSummary {
        private Long id;
        private String name;
        private Long competitionId;
        private String competitionTitle;
    }

    @Getter @Builder
    public static class UserSummary {
        private Long id;
        private String nickname;
        private String email;
        private String profileImageUrl;
    }

    public static CompetitionTeamRequestResponse from(CompetitionTeamRequest r) {
        return CompetitionTeamRequestResponse.builder()
                .id(r.getId())
                .team(TeamSummary.builder()
                        .id(r.getTeam().getId())
                        .name(r.getTeam().getName())
                        .competitionId(r.getTeam().getCompetition().getId())
                        .competitionTitle(r.getTeam().getCompetition().getTitle())
                        .build())
                .sender(UserSummary.builder()
                        .id(r.getSender().getId())
                        .nickname(r.getSender().getNickname())
                        .email(r.getSender().getEmail())
                        .profileImageUrl(r.getSender().getProfileImageUrl())
                        .build())
                .receiver(UserSummary.builder()
                        .id(r.getReceiver().getId())
                        .nickname(r.getReceiver().getNickname())
                        .email(r.getReceiver().getEmail())
                        .profileImageUrl(r.getReceiver().getProfileImageUrl())
                        .build())
                .message(r.getMessage())
                .part(r.getPart())
                .status(r.getStatus().name())
                .createdAt(r.getCreatedAt())
                .build();
    }
}
