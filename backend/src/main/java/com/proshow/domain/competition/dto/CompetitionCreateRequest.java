package com.proshow.domain.competition.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import lombok.Getter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
public class CompetitionCreateRequest {

    @NotBlank
    private String title;

    @NotBlank
    private String description;

    @NotBlank
    private String type; // INTERNAL | EXTERNAL

    private String organizer;
    private String applyUrl;
    private String prize;

    private LocalDateTime registrationDeadline;
    private LocalDate competitionStartDate;
    private LocalDate competitionEndDate;

    @Positive
    private int maxTeamSize = 5;

    @Positive
    private int minTeamSize = 1;

    private String status = "OPEN"; // UPCOMING | OPEN | CLOSED
}
