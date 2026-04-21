package com.proshow.domain.message.repository;

import com.proshow.domain.message.entity.Conversation;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ConversationRepository extends JpaRepository<Conversation, Long> {

    @Query("SELECT c FROM Conversation c WHERE (c.user1.id = :a AND c.user2.id = :b) OR (c.user1.id = :b AND c.user2.id = :a)")
    Optional<Conversation> findByUsers(@Param("a") Long a, @Param("b") Long b);

    @Query("SELECT c FROM Conversation c WHERE c.user1.id = :userId OR c.user2.id = :userId ORDER BY c.updatedAt DESC")
    List<Conversation> findByUserId(@Param("userId") Long userId);

    Page<Conversation> findByUser1NicknameContainingOrUser2NicknameContaining(String n1, String n2, Pageable pageable);
}
