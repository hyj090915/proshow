package com.proshow.domain.workspace.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter @NoArgsConstructor
public class TeamTaskRequest {
    private String title;
    private String description;
    private Long assigneeId;
    private String status; // TODO, IN_PROGRESS, DONE
}
