package com.proshow.domain.workspace.repository;

import com.proshow.domain.workspace.entity.TeamChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TeamChatMessageRepository extends JpaRepository<TeamChatMessage, Long> {
    List<TeamChatMessage> findByWorkspaceIdOrderByCreatedAtAsc(Long workspaceId);
}
