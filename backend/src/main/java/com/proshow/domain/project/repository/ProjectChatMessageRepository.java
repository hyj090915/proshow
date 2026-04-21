package com.proshow.domain.project.repository;

import com.proshow.domain.project.entity.ProjectChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProjectChatMessageRepository extends JpaRepository<ProjectChatMessage, Long> {
    List<ProjectChatMessage> findByProjectIdOrderByCreatedAtAsc(Long projectId);
}
