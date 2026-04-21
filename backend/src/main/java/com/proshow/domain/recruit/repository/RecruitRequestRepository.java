package com.proshow.domain.recruit.repository;

import com.proshow.domain.recruit.entity.RecruitRequest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RecruitRequestRepository extends JpaRepository<RecruitRequest, Long> {
    boolean existsBySenderIdAndReceiverIdAndStatus(Long senderId, Long receiverId, RecruitRequest.RequestStatus status);
    List<RecruitRequest> findByReceiverIdOrderByCreatedAtDesc(Long receiverId);
    List<RecruitRequest> findBySenderIdOrderByCreatedAtDesc(Long senderId);
    List<RecruitRequest> findByRecruitIdAndStatus(Long recruitId, RecruitRequest.RequestStatus status);
}
