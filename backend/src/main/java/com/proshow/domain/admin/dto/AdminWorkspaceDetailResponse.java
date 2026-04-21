package com.proshow.domain.admin.dto;

import com.proshow.domain.workspace.entity.*;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Getter @Builder
public class AdminWorkspaceDetailResponse {
    private Long id;
    private String title;
    private String description;
    private String status;
    private String sourceType;
    private String sourceTitle;
    private LocalDateTime createdAt;

    private List<MemberInfo> members;
    private List<TaskInfo> tasks;
    private List<DocInfo> docs;
    private List<ChatInfo> recentMessages;

    @Getter @Builder
    public static class MemberInfo {
        private Long userId;
        private String nickname;
        private String email;
        private String profileImageUrl;
        private String role;
    }

    @Getter @Builder
    public static class TaskInfo {
        private Long id;
        private String title;
        private String description;
        private String status;
        private String assigneeNickname;
        private LocalDateTime createdAt;
    }

    @Getter @Builder
    public static class DocInfo {
        private Long id;
        private String title;
        private String authorNickname;
        private LocalDateTime updatedAt;
    }

    @Getter @Builder
    public static class ChatInfo {
        private Long id;
        private String senderNickname;
        private String content;
        private LocalDateTime createdAt;
    }

    public static AdminWorkspaceDetailResponse from(TeamWorkspace w,
                                                     List<TeamTask> tasks,
                                                     List<TeamPlanningDoc> docs,
                                                     List<TeamChatMessage> messages) {
        String sourceType = w.getCompetitionTeam() != null ? "COMPETITION" : "RECRUIT";
        String sourceTitle = w.getCompetitionTeam() != null
                ? w.getCompetitionTeam().getCompetition().getTitle()
                : (w.getRecruit() != null ? w.getRecruit().getTitle() : null);

        return AdminWorkspaceDetailResponse.builder()
                .id(w.getId())
                .title(w.getTitle())
                .description(w.getDescription())
                .status(w.getStatus().name())
                .sourceType(sourceType)
                .sourceTitle(sourceTitle)
                .createdAt(w.getCreatedAt())
                .members(w.getMembers().stream().map(m -> MemberInfo.builder()
                        .userId(m.getUser().getId())
                        .nickname(m.getUser().getNickname())
                        .email(m.getUser().getEmail())
                        .profileImageUrl(m.getUser().getProfileImageUrl())
                        .role(m.getRole().name())
                        .build()).collect(Collectors.toList()))
                .tasks(tasks.stream().map(t -> TaskInfo.builder()
                        .id(t.getId())
                        .title(t.getTitle())
                        .description(t.getDescription())
                        .status(t.getStatus().name())
                        .assigneeNickname(t.getAssignee() != null ? t.getAssignee().getNickname() : null)
                        .createdAt(t.getCreatedAt())
                        .build()).collect(Collectors.toList()))
                .docs(docs.stream().map(d -> DocInfo.builder()
                        .id(d.getId())
                        .title(d.getTitle())
                        .authorNickname(d.getAuthor().getNickname())
                        .updatedAt(d.getUpdatedAt())
                        .build()).collect(Collectors.toList()))
                .recentMessages(messages.stream().map(msg -> ChatInfo.builder()
                        .id(msg.getId())
                        .senderNickname(msg.getSender().getNickname())
                        .content(msg.getContent())
                        .createdAt(msg.getCreatedAt())
                        .build()).collect(Collectors.toList()))
                .build();
    }
}
