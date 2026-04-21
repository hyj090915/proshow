package com.proshow.domain.recruit.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class RecruitCreateRequest {
    @NotBlank
    private String title;
    @NotBlank
    private String description;
    private String ideaSummary;
    @Positive
    private int headcount;
    private List<String> wantedParts;
    private List<String> techStacks;
}
