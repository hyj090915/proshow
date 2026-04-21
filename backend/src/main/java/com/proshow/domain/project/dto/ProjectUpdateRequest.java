package com.proshow.domain.project.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.util.List;

@Getter
@Setter
public class ProjectUpdateRequest {
    private String title;
    private String description;
    private String deployUrl;
    private String githubUrl;
    private String type;
    private LocalDate startDate;
    private LocalDate endDate;
    private List<String> techStacks;
}
