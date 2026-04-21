package com.proshow.domain.recruit.repository;

import com.proshow.domain.recruit.entity.Recruit;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RecruitRepository extends JpaRepository<Recruit, Long> {
    Page<Recruit> findByStatus(Recruit.RecruitStatus status, Pageable pageable);
    boolean existsByAuthorIdAndStatus(Long authorId, Recruit.RecruitStatus status);
    Page<Recruit> findByTitleContaining(String keyword, Pageable pageable);
}
