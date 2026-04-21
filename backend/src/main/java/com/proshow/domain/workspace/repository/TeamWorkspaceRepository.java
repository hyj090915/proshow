package com.proshow.domain.workspace.repository;

import com.proshow.domain.workspace.entity.TeamWorkspace;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface TeamWorkspaceRepository extends JpaRepository<TeamWorkspace, Long> {
    Optional<TeamWorkspace> findByRecruitId(Long recruitId);
    Optional<TeamWorkspace> findByCompetitionTeamId(Long competitionTeamId);
    Page<TeamWorkspace> findByTitleContaining(String title, Pageable pageable);

    @Query("SELECT DISTINCT w FROM TeamWorkspace w JOIN w.members m WHERE m.user.id = :userId ORDER BY w.createdAt DESC")
    List<TeamWorkspace> findByMemberUserId(@Param("userId") Long userId);
}
