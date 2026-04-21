package com.proshow.domain.workspace.repository;

import com.proshow.domain.workspace.entity.TeamTask;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TeamTaskRepository extends JpaRepository<TeamTask, Long> {
    List<TeamTask> findByWorkspaceIdOrderByCreatedAtAsc(Long workspaceId);
}
