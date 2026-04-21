package com.proshow.domain.workspace.repository;

import com.proshow.domain.workspace.entity.TeamWorkspaceMember;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface TeamWorkspaceMemberRepository extends JpaRepository<TeamWorkspaceMember, Long> {
    boolean existsByWorkspaceIdAndUserId(Long workspaceId, Long userId);
    Optional<TeamWorkspaceMember> findByWorkspaceIdAndUserId(Long workspaceId, Long userId);
}
