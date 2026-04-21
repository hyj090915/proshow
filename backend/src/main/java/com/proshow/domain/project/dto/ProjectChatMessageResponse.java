package com.proshow.domain.project.dto;

import com.proshow.domain.project.entity.ProjectChatMessage;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class ProjectChatMessageResponse {
    private Long id;
    private Long senderId;
    private String senderNickname;
    private String senderProfileImageUrl;
    private String content;
    private LocalDateTime createdAt;

    public static ProjectChatMessageResponse from(ProjectChatMessage m) {
        return ProjectChatMessageResponse.builder()
                .id(m.getId())
                .senderId(m.getSender().getId())
                .senderNickname(m.getSender().getNickname())
                .senderProfileImageUrl(m.getSender().getProfileImageUrl())
                .content(m.getContent())
                .createdAt(m.getCreatedAt())
                .build();
    }
}
