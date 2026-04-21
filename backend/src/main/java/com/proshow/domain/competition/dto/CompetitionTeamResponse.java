package com.proshow.domain.competition.dto;

import com.proshow.domain.competition.entity.*;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Getter
@Builder
public class CompetitionTeamResponse {

    private Long id;
    private Long competitionId;
    private String competitionTitle;
    private MemberSummary leader;
    private String name;
    private String description;
    private int headcount;
    private int currentCount;
    private String status;
    private List<String> wantedParts;
    private List<String> techStacks;
    private List<TeamMemberSummary> members;
    private LocalDateTime createdAt;

    @Getter @Builder
    public static class MemberSummary {
        private Long id;
        private String nickname;
        private String email;
        private String profileImageUrl;
    }

    @Getter @Builder
    public static class TeamMemberSummary {
        private Long userId;
        private String nickname;
        private String email;
        private String profileImageUrl;
        private String role;
        private String part;
    }

    public static CompetitionTeamResponse from(CompetitionTeam t) {
        return CompetitionTeamResponse.builder()
                .id(t.getId())
                .competitionId(t.getCompetition().getId())
                .competitionTitle(t.getCompetition().getTitle())
                .leader(MemberSummary.builder()
                        .id(t.getLeader().getId())
                        .nickname(t.getLeader().getNickname())
                        .email(t.getLeader().getEmail())
                        .profileImageUrl(t.getLeader().getProfileImageUrl())
                        .build())
                .name(t.getName())
                .description(t.getDescription())
                .headcount(t.getHeadcount())
                .currentCount(t.getMembers().size())
                .status(t.getStatus().name())
                .wantedParts(t.getWantedParts().stream()
                        .map(CompetitionTeamWantedPart::getPart).collect(Collectors.toList()))
                .techStacks(t.getTechStacks().stream()
                        .map(CompetitionTeamTechStack::getName).collect(Collectors.toList()))
                .members(t.getMembers().stream().map(m -> TeamMemberSummary.builder()
                        .userId(m.getUser().getId())
                        .nickname(m.getUser().getNickname())
                        .email(m.getUser().getEmail())
                        .profileImageUrl(m.getUser().getProfileImageUrl())
                        .role(m.getRole().name())
                        .part(m.getPart())
                        .build()).collect(Collectors.toList()))
                .createdAt(t.getCreatedAt())
                .build();
    }
}
