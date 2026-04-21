package com.proshow.domain.admin.dto;

import com.proshow.domain.user.entity.User;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class AdminUserResponse {
    private Long id;
    private String email;
    private String nickname;
    private String role;
    private boolean isVerified;
    private Integer grade;
    private Integer classNum;
    private String profileImageUrl;
    private LocalDateTime createdAt;

    public static AdminUserResponse from(User user) {
        return AdminUserResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .nickname(user.getNickname())
                .role(user.getRole().name())
                .isVerified(user.isVerified())
                .grade(user.getGrade())
                .classNum(user.getClassNum())
                .profileImageUrl(user.getProfileImageUrl())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
