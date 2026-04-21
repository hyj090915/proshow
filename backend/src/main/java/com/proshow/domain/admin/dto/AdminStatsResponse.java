package com.proshow.domain.admin.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class AdminStatsResponse {
    private long totalUsers;
    private long totalProjects;
    private long totalRecruits;
    private long totalComments;
    private long totalConversations;
    private long totalWorkspaces;
}
