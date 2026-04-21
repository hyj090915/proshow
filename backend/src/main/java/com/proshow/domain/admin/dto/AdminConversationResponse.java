package com.proshow.domain.admin.dto;

import com.proshow.domain.message.entity.Conversation;
import com.proshow.domain.message.entity.Message;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Builder
public class AdminConversationResponse {
    private Long id;
    private ParticipantSummary user1;
    private ParticipantSummary user2;
    private int messageCount;
    private LocalDateTime updatedAt;
    private List<MessageItem> messages;

    @Getter @Builder
    public static class ParticipantSummary {
        private Long id;
        private String nickname;
        private String email;
    }

    @Getter @Builder
    public static class MessageItem {
        private Long id;
        private Long senderId;
        private String senderNickname;
        private String content;
        private LocalDateTime createdAt;
    }

    public static AdminConversationResponse from(Conversation conv, boolean withMessages) {
        List<MessageItem> msgs = withMessages
            ? conv.getMessages().stream().map(m -> MessageItem.builder()
                .id(m.getId())
                .senderId(m.getSender().getId())
                .senderNickname(m.getSender().getNickname())
                .content(m.getContent())
                .createdAt(m.getCreatedAt())
                .build()).toList()
            : null;

        return AdminConversationResponse.builder()
                .id(conv.getId())
                .user1(ParticipantSummary.builder()
                        .id(conv.getUser1().getId())
                        .nickname(conv.getUser1().getNickname())
                        .email(conv.getUser1().getEmail())
                        .build())
                .user2(ParticipantSummary.builder()
                        .id(conv.getUser2().getId())
                        .nickname(conv.getUser2().getNickname())
                        .email(conv.getUser2().getEmail())
                        .build())
                .messageCount(conv.getMessages().size())
                .updatedAt(conv.getUpdatedAt())
                .messages(msgs)
                .build();
    }
}
