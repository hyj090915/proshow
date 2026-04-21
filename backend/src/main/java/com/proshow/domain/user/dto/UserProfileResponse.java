package com.proshow.domain.user.dto;

import com.proshow.domain.user.entity.User;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Getter
@Builder
public class UserProfileResponse {
    private Long id;
    private String email;
    private String nickname;
    private String bio;
    private String profileImageUrl;
    private List<String> techStacks;
    private Integer grade;
    private Integer classNum;
    private String role;
    private LocalDateTime createdAt;

    public static UserProfileResponse from(User user) {
        return UserProfileResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .nickname(user.getNickname())
                .bio(user.getBio())
                .profileImageUrl(user.getProfileImageUrl())
                .techStacks(user.getTechStacks().stream()
                        .map(ts -> ts.getName())
                        .collect(Collectors.toList()))
                .grade(user.getGrade())
                .classNum(user.getClassNum())
                .role(user.getRole().name())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
