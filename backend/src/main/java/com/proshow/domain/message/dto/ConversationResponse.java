package com.proshow.domain.message.dto;

import com.proshow.domain.message.entity.Conversation;
import com.proshow.domain.message.entity.Message;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class ConversationResponse {
    private Long id;
    private UserSummary otherUser;
    private String lastMessage;
    private LocalDateTime lastMessageAt;
    private long unreadCount;

    @Getter @Builder
    public static class UserSummary {
        private Long id;
        private String nickname;
        private String email;
        private String profileImageUrl;
    }

    public static ConversationResponse of(Conversation conv, Long myId, Message lastMsg, long unread) {
        var other = conv.getUser1().getId().equals(myId) ? conv.getUser2() : conv.getUser1();
        return ConversationResponse.builder()
                .id(conv.getId())
                .otherUser(UserSummary.builder()
                        .id(other.getId())
                        .nickname(other.getNickname())
                        .email(other.getEmail())
                        .profileImageUrl(other.getProfileImageUrl())
                        .build())
                .lastMessage(lastMsg != null ? lastMsg.getContent() : null)
                .lastMessageAt(lastMsg != null ? lastMsg.getCreatedAt() : conv.getCreatedAt())
                .unreadCount(unread)
                .build();
    }
}
