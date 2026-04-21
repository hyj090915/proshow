package com.proshow.domain.competition.repository;

import com.proshow.domain.competition.entity.CompetitionTeam;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CompetitionTeamRepository extends JpaRepository<CompetitionTeam, Long> {
    List<CompetitionTeam> findByCompetitionIdOrderByCreatedAtDesc(Long competitionId);
    List<CompetitionTeam> findAllByOrderByCreatedAtDesc();

    @Query("SELECT COUNT(m) > 0 FROM CompetitionTeamMember m WHERE m.team.competition.id = :competitionId AND m.user.id = :userId")
    boolean existsByCompetitionIdAndMembersUserId(@Param("competitionId") Long competitionId, @Param("userId") Long userId);
}
