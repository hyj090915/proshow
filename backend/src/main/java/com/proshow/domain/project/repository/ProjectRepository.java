package com.proshow.domain.project.repository;

import com.proshow.domain.project.entity.Project;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ProjectRepository extends JpaRepository<Project, Long> {
    @Query("SELECT DISTINCT p FROM Project p JOIN p.techStacks ts WHERE ts.name = :techStack")
    Page<Project> findByTechStack(@Param("techStack") String techStack, Pageable pageable);
    Page<Project> findByType(Project.ProjectType type, Pageable pageable);
    List<Project> findByMembersUserIdOrderByCreatedAtDesc(Long userId);
    Page<Project> findByTitleContaining(String keyword, Pageable pageable);
}
