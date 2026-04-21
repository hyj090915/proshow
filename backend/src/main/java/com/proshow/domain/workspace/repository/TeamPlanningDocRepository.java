package com.proshow.domain.workspace.repository;

import com.proshow.domain.workspace.entity.TeamPlanningDoc;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TeamPlanningDocRepository extends JpaRepository<TeamPlanningDoc, Long> {
    List<TeamPlanningDoc> findByWorkspaceIdOrderByUpdatedAtDesc(Long workspaceId);
}
