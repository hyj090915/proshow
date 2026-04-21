package com.proshow.domain.user.repository;

import com.proshow.domain.user.entity.UserTechStack;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserTechStackRepository extends JpaRepository<UserTechStack, Long> {
}
