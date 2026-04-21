package com.proshow.domain.competition.dto;

import com.proshow.domain.competition.entity.Competition;
import com.proshow.domain.user.entity.User;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Builder
public class CompetitionResponse {

    private Long id;
    private String title;
    private String description;
    private String type;
    private String organizer;
    private String applyUrl;
    private String prize;
    private LocalDateTime registrationDeadline;
    private LocalDate competitionStartDate;
    private LocalDate competitionEndDate;
    private int maxTeamSize;
    private int minTeamSize;
    private String status;
    private String imageUrl;
    private CreatorSummary createdBy;
    private LocalDateTime createdAt;
    private int teamCount;

    @Getter
    @Builder
    public static class CreatorSummary {
        private Long id;
        private String nickname;
        private String email;
    }

    public static CompetitionResponse from(Competition c) {
        User creator = c.getCreatedBy();
        return CompetitionResponse.builder()
                .id(c.getId())
                .title(c.getTitle())
                .description(c.getDescription())
                .type(c.getType().name())
                .organizer(c.getOrganizer())
                .applyUrl(c.getApplyUrl())
                .prize(c.getPrize())
                .registrationDeadline(c.getRegistrationDeadline())
                .competitionStartDate(c.getCompetitionStartDate())
                .competitionEndDate(c.getCompetitionEndDate())
                .maxTeamSize(c.getMaxTeamSize())
                .minTeamSize(c.getMinTeamSize())
                .status(c.getStatus().name())
                .imageUrl(c.getImageUrl())
                .createdBy(CreatorSummary.builder()
                        .id(creator.getId())
                        .nickname(creator.getNickname())
                        .email(creator.getEmail())
                        .build())
                .createdAt(c.getCreatedAt())
                .teamCount(c.getTeams().size())
                .build();
    }
}
