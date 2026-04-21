package com.proshow.domain.workspace.dto;

import com.proshow.domain.workspace.entity.TeamWorkspace;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter @Builder
public class WorkspaceSummaryResponse {
    private Long id;
    private String title;
    private String description;
    private String status;
    private int memberCount;
    private String sourceType;   // RECRUIT | COMPETITION
    private String sourceTitle;  // 관련 모집글 제목 또는 대회명
    private LocalDateTime createdAt;

    public static WorkspaceSummaryResponse from(TeamWorkspace w) {
        String sourceType = w.getCompetitionTeam() != null ? "COMPETITION" : "RECRUIT";
        String sourceTitle = w.getCompetitionTeam() != null
                ? w.getCompetitionTeam().getCompetition().getTitle()
                : (w.getRecruit() != null ? w.getRecruit().getTitle() : null);
        return WorkspaceSummaryResponse.builder()
                .id(w.getId())
                .title(w.getTitle())
                .description(w.getDescription())
                .status(w.getStatus().name())
                .memberCount(w.getMembers().size())
                .sourceType(sourceType)
                .sourceTitle(sourceTitle)
                .createdAt(w.getCreatedAt())
                .build();
    }
}
