package com.proshow.domain.competition.repository;

import com.proshow.domain.competition.entity.CompetitionTeamMember;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CompetitionTeamMemberRepository extends JpaRepository<CompetitionTeamMember, Long> {
    boolean existsByTeamIdAndUserId(Long teamId, Long userId);
}
