package com.proshow.domain.user.repository;

import com.proshow.domain.user.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    boolean existsByNickname(String nickname);

    @Query("SELECT u FROM User u WHERE u.nickname LIKE %:q% OR u.email LIKE %:q%")
    List<User> searchByNicknameOrEmail(@Param("q") String q);

    Page<User> findByEmailContainingOrNicknameContaining(String email, String nickname, Pageable pageable);
}
