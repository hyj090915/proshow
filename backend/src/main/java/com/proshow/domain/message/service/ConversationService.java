package com.proshow.domain.message.service;

import com.proshow.domain.message.dto.ConversationResponse;
import com.proshow.domain.message.dto.MessageResponse;
import com.proshow.domain.message.entity.Conversation;
import com.proshow.domain.message.entity.Message;
import com.proshow.domain.message.repository.ConversationRepository;
import com.proshow.domain.message.repository.MessageRepository;
import com.proshow.domain.user.entity.User;
import com.proshow.domain.user.repository.UserRepository;
import com.proshow.global.exception.CustomException;
import com.proshow.global.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class ConversationService {

    private final ConversationRepository conversationRepository;
    private final MessageRepository messageRepository;
    private final UserRepository userRepository;

    // 대화방 가져오기 (없으면 생성)
    public ConversationResponse getOrCreate(Long myId, Long targetId) {
        if (myId.equals(targetId)) throw new CustomException(ErrorCode.SELF_REQUEST_NOT_ALLOWED);

        Conversation conv = conversationRepository.findByUsers(myId, targetId)
                .orElseGet(() -> {
                    User me = userRepository.findById(myId).orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
                    User target = userRepository.findById(targetId).orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
                    return conversationRepository.save(Conversation.builder().user1(me).user2(target).build());
                });

        Message last = messageRepository.findLastMessage(conv.getId()).orElse(null);
        long unread = messageRepository.countByConversationIdAndIsReadFalseAndSenderIdNot(conv.getId(), myId);
        return ConversationResponse.of(conv, myId, last, unread);
    }

    @Transactional(readOnly = true)
    public List<ConversationResponse> getMyConversations(Long myId) {
        return conversationRepository.findByUserId(myId).stream()
                .map(conv -> {
                    Message last = messageRepository.findLastMessage(conv.getId()).orElse(null);
                    long unread = messageRepository.countByConversationIdAndIsReadFalseAndSenderIdNot(conv.getId(), myId);
                    return ConversationResponse.of(conv, myId, last, unread);
                })
                .toList();
    }

    @Transactional(readOnly = true)
    public List<MessageResponse> getMessages(Long conversationId, Long myId) {
        Conversation conv = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        if (!conv.getUser1().getId().equals(myId) && !conv.getUser2().getId().equals(myId)) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
        return messageRepository.findByConversationIdOrderByCreatedAtAsc(conversationId)
                .stream().map(MessageResponse::from).toList();
    }

    public MessageResponse sendMessage(Long conversationId, Long senderId, String content) {
        Conversation conv = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        if (!conv.getUser1().getId().equals(senderId) && !conv.getUser2().getId().equals(senderId)) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
        User sender = userRepository.findById(senderId).orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        Message msg = Message.builder()
                .conversation(conv)
                .sender(sender)
                .content(content)
                .build();
        messageRepository.save(msg);
        // updatedAt 갱신
        conv.setUpdatedAt(msg.getCreatedAt());
        return MessageResponse.from(msg);
    }

    // 메시지 읽음 처리
    public void markAsRead(Long conversationId, Long myId) {
        messageRepository.findByConversationIdOrderByCreatedAtAsc(conversationId).stream()
                .filter(m -> !m.getSender().getId().equals(myId) && !m.isRead())
                .forEach(m -> m.setRead(true));
    }
}
