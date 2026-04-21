package com.proshow.domain.workspace.dto;

import com.proshow.domain.workspace.entity.TeamPlanningDoc;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter @Builder
public class PlanningDocResponse {
    private Long id;
    private String title;
    private String content;
    private Long authorId;
    private String authorNickname;
    private LocalDateTime updatedAt;

    public static PlanningDocResponse from(TeamPlanningDoc d) {
        return PlanningDocResponse.builder()
                .id(d.getId())
                .title(d.getTitle())
                .content(d.getContent())
                .authorId(d.getAuthor().getId())
                .authorNickname(d.getAuthor().getNickname())
                .updatedAt(d.getUpdatedAt())
                .build();
    }
}
