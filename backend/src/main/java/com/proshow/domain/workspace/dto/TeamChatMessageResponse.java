package com.proshow.domain.workspace.dto;

import com.proshow.domain.workspace.entity.TeamChatMessage;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter @Builder
public class TeamChatMessageResponse {
    private Long id;
    private Long senderId;
    private String senderNickname;
    private String senderProfileImageUrl;
    private String content;
    private LocalDateTime createdAt;

    public static TeamChatMessageResponse from(TeamChatMessage m) {
        return TeamChatMessageResponse.builder()
                .id(m.getId())
                .senderId(m.getSender().getId())
                .senderNickname(m.getSender().getNickname())
                .senderProfileImageUrl(m.getSender().getProfileImageUrl())
                .content(m.getContent())
                .createdAt(m.getCreatedAt())
                .build();
    }
}
