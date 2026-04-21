package com.proshow.domain.competition.repository;

import com.proshow.domain.competition.entity.CompetitionTeamRequest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CompetitionTeamRequestRepository extends JpaRepository<CompetitionTeamRequest, Long> {
    List<CompetitionTeamRequest> findByReceiverIdOrderByCreatedAtDesc(Long receiverId);
    List<CompetitionTeamRequest> findBySenderIdOrderByCreatedAtDesc(Long senderId);
    boolean existsByTeamIdAndSenderIdAndStatus(Long teamId, Long senderId, CompetitionTeamRequest.RequestStatus status);
}
