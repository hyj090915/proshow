package com.proshow.domain.workspace.dto;

import com.proshow.domain.workspace.entity.TeamTask;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter @Builder
public class TeamTaskResponse {
    private Long id;
    private String title;
    private String description;
    private Long assigneeId;
    private String assigneeNickname;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static TeamTaskResponse from(TeamTask t) {
        return TeamTaskResponse.builder()
                .id(t.getId())
                .title(t.getTitle())
                .description(t.getDescription())
                .assigneeId(t.getAssignee() != null ? t.getAssignee().getId() : null)
                .assigneeNickname(t.getAssignee() != null ? t.getAssignee().getNickname() : null)
                .status(t.getStatus().name())
                .createdAt(t.getCreatedAt())
                .updatedAt(t.getUpdatedAt())
                .build();
    }
}
