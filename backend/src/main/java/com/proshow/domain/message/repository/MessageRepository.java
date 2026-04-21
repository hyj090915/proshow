package com.proshow.domain.message.repository;

import com.proshow.domain.message.entity.Message;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface MessageRepository extends JpaRepository<Message, Long> {

    List<Message> findByConversationIdOrderByCreatedAtAsc(Long conversationId);

    @Query("SELECT m FROM Message m WHERE m.conversation.id = :convId ORDER BY m.createdAt DESC LIMIT 1")
    Optional<Message> findLastMessage(@Param("convId") Long convId);

    long countByConversationIdAndIsReadFalseAndSenderIdNot(Long conversationId, Long senderId);
}
