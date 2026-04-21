package com.proshow.domain.workspace.dto;

import com.proshow.domain.workspace.entity.TeamWorkspace;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Getter @Builder
public class WorkspaceResponse {
    private Long id;
    private String title;
    private String description;
    private String status;
    private List<MemberInfo> members;
    private LocalDateTime createdAt;

    @Getter @Builder
    public static class MemberInfo {
        private Long userId;
        private String nickname;
        private String email;
        private String profileImageUrl;
        private String role;
    }

    public static WorkspaceResponse from(TeamWorkspace w) {
        return WorkspaceResponse.builder()
                .id(w.getId())
                .title(w.getTitle())
                .description(w.getDescription())
                .status(w.getStatus().name())
                .members(w.getMembers().stream().map(m -> MemberInfo.builder()
                        .userId(m.getUser().getId())
                        .nickname(m.getUser().getNickname())
                        .email(m.getUser().getEmail())
                        .profileImageUrl(m.getUser().getProfileImageUrl())
                        .role(m.getRole().name())
                        .build()).collect(Collectors.toList()))
                .createdAt(w.getCreatedAt())
                .build();
    }
}
