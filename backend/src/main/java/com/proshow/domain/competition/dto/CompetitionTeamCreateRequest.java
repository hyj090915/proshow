package com.proshow.domain.competition.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import lombok.Getter;

import java.util.List;

@Getter
public class CompetitionTeamCreateRequest {

    @NotBlank
    private String name;

    private String description;

    @Positive
    private int headcount;

    @NotBlank
    private String leaderPart;

    private List<String> wantedParts;
    private List<String> techStacks;
}
