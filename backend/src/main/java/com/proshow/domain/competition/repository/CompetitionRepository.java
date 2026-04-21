package com.proshow.domain.competition.repository;

import com.proshow.domain.competition.entity.Competition;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CompetitionRepository extends JpaRepository<Competition, Long> {
    Page<Competition> findByStatus(Competition.CompetitionStatus status, Pageable pageable);
    Page<Competition> findByType(Competition.CompetitionType type, Pageable pageable);
    Page<Competition> findByStatusAndType(Competition.CompetitionStatus status, Competition.CompetitionType type, Pageable pageable);
}
