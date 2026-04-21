package com.proshow.domain.admin.service;

import com.proshow.domain.admin.dto.AdminConversationResponse;
import com.proshow.domain.admin.dto.AdminStatsResponse;
import com.proshow.domain.admin.dto.AdminUserResponse;
import com.proshow.domain.admin.dto.AdminWorkspaceDetailResponse;
import com.proshow.domain.comment.entity.Comment;
import com.proshow.domain.comment.repository.CommentRepository;
import com.proshow.domain.message.entity.Conversation;
import com.proshow.domain.message.repository.ConversationRepository;
import com.proshow.domain.project.dto.ProjectSummaryResponse;
import com.proshow.domain.project.entity.Project;
import com.proshow.domain.project.entity.ProjectTechStack;
import com.proshow.domain.project.repository.ProjectRepository;
import com.proshow.domain.project.repository.ProjectTechStackRepository;
import com.proshow.domain.recruit.dto.RecruitResponse;
import com.proshow.domain.recruit.entity.Recruit;
import com.proshow.domain.recruit.entity.RecruitTechStack;
import com.proshow.domain.recruit.entity.RecruitWantedPart;
import com.proshow.domain.recruit.repository.RecruitRepository;
import com.proshow.domain.user.entity.User;
import com.proshow.domain.user.repository.UserRepository;
import com.proshow.domain.workspace.dto.WorkspaceSummaryResponse;
import com.proshow.domain.workspace.entity.TeamWorkspace;
import com.proshow.domain.workspace.entity.TeamWorkspaceMember;
import com.proshow.domain.workspace.repository.*;
import com.proshow.global.exception.CustomException;
import com.proshow.global.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Transactional
public class AdminService {

    private final UserRepository userRepository;
    private final ProjectRepository projectRepository;
    private final ProjectTechStackRepository projectTechStackRepository;
    private final RecruitRepository recruitRepository;
    private final CommentRepository commentRepository;
    private final ConversationRepository conversationRepository;
    private final TeamWorkspaceRepository teamWorkspaceRepository;
    private final TeamWorkspaceMemberRepository teamWorkspaceMemberRepository;
    private final TeamTaskRepository teamTaskRepository;
    private final TeamPlanningDocRepository teamPlanningDocRepository;
    private final TeamChatMessageRepository teamChatMessageRepository;

    // ── 통계 ──────────────────────────────────────────
    @Transactional(readOnly = true)
    public AdminStatsResponse getStats() {
        return AdminStatsResponse.builder()
                .totalUsers(userRepository.count())
                .totalProjects(projectRepository.count())
                .totalRecruits(recruitRepository.count())
                .totalComments(commentRepository.count())
                .totalConversations(conversationRepository.count())
                .totalWorkspaces(teamWorkspaceRepository.count())
                .build();
    }

    // ── 회원 관리 ──────────────────────────────────────
    @Transactional(readOnly = true)
    public Page<AdminUserResponse> getUsers(int page, int size, String keyword) {
        PageRequest pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        if (keyword != null && !keyword.isBlank()) {
            return userRepository.findByEmailContainingOrNicknameContaining(keyword, keyword, pageable)
                    .map(AdminUserResponse::from);
        }
        return userRepository.findAll(pageable).map(AdminUserResponse::from);
    }

    public void deleteUser(Long userId, Long adminId, boolean isSuperAdmin) {
        if (userId.equals(adminId)) throw new CustomException(ErrorCode.FORBIDDEN);
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        // ADMIN은 다른 관리자 계정 삭제 불가
        if (!isSuperAdmin && (user.getRole() == User.Role.ADMIN || user.getRole() == User.Role.SUPER_ADMIN)) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
        // SUPER_ADMIN은 다른 SUPER_ADMIN 삭제 불가
        if (isSuperAdmin && user.getRole() == User.Role.SUPER_ADMIN) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
        userRepository.delete(user);
    }

    public void changeUserRole(Long userId, Long adminId, boolean isSuperAdmin, String role) {
        if (userId.equals(adminId)) throw new CustomException(ErrorCode.FORBIDDEN);
        // 일반 ADMIN은 역할 변경 권한 없음
        if (!isSuperAdmin) throw new CustomException(ErrorCode.FORBIDDEN);
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        // SUPER_ADMIN은 다른 SUPER_ADMIN 변경 불가
        if (user.getRole() == User.Role.SUPER_ADMIN) throw new CustomException(ErrorCode.FORBIDDEN);
        // SUPER_ADMIN으로 승격은 불가 (DB에서만)
        if ("SUPER_ADMIN".equals(role)) throw new CustomException(ErrorCode.FORBIDDEN);
        user.setRole(User.Role.valueOf(role));
    }

    // ── 프로젝트 관리 ──────────────────────────────────
    @Transactional(readOnly = true)
    public Page<ProjectSummaryResponse> getProjects(int page, int size, String keyword) {
        PageRequest pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        if (keyword != null && !keyword.isBlank()) {
            return projectRepository.findByTitleContaining(keyword, pageable)
                    .map(ProjectSummaryResponse::from);
        }
        return projectRepository.findAll(pageable).map(ProjectSummaryResponse::from);
    }

    public void updateProject(Long projectId, Map<String, Object> body) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        if (body.containsKey("title")) project.setTitle((String) body.get("title"));
        if (body.containsKey("description")) project.setDescription((String) body.get("description"));
        if (body.containsKey("deployUrl")) project.setDeployUrl((String) body.get("deployUrl"));
        if (body.containsKey("githubUrl")) project.setGithubUrl((String) body.get("githubUrl"));
        if (body.containsKey("techStacks")) {
            project.getTechStacks().clear();
            @SuppressWarnings("unchecked")
            List<String> stacks = (List<String>) body.get("techStacks");
            stacks.forEach(name -> project.getTechStacks().add(
                    ProjectTechStack.builder().project(project).name(name).build()));
        }
    }

    public void deleteProject(Long projectId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        projectRepository.delete(project);
    }

    // ── 모집 글 관리 ──────────────────────────────────
    @Transactional(readOnly = true)
    public Page<RecruitResponse> getRecruits(int page, int size, String keyword) {
        PageRequest pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        if (keyword != null && !keyword.isBlank()) {
            return recruitRepository.findByTitleContaining(keyword, pageable)
                    .map(RecruitResponse::from);
        }
        return recruitRepository.findAll(pageable).map(RecruitResponse::from);
    }

    public void updateRecruit(Long recruitId, Map<String, Object> body) {
        Recruit recruit = recruitRepository.findById(recruitId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        if (body.containsKey("title")) recruit.setTitle((String) body.get("title"));
        if (body.containsKey("description")) recruit.setDescription((String) body.get("description"));
        if (body.containsKey("ideaSummary")) recruit.setIdeaSummary((String) body.get("ideaSummary"));
        if (body.containsKey("headcount")) recruit.setHeadcount((Integer) body.get("headcount"));
        if (body.containsKey("wantedParts")) {
            recruit.getWantedParts().clear();
            @SuppressWarnings("unchecked")
            List<String> parts = (List<String>) body.get("wantedParts");
            parts.forEach(p -> recruit.getWantedParts().add(
                    RecruitWantedPart.builder().recruit(recruit).part(p).build()));
        }
        if (body.containsKey("techStacks")) {
            recruit.getTechStacks().clear();
            @SuppressWarnings("unchecked")
            List<String> stacks = (List<String>) body.get("techStacks");
            stacks.forEach(name -> recruit.getTechStacks().add(
                    RecruitTechStack.builder().recruit(recruit).name(name).build()));
        }
    }

    public void deleteRecruit(Long recruitId) {
        Recruit recruit = recruitRepository.findById(recruitId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        recruitRepository.delete(recruit);
    }

    public void closeRecruit(Long recruitId) {
        Recruit recruit = recruitRepository.findById(recruitId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        recruit.setStatus(Recruit.RecruitStatus.CLOSED);
    }

    // ── 댓글 관리 ──────────────────────────────────────
    public void updateComment(Long commentId, String content) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        comment.setContent(content);
    }

    public void deleteComment(Long commentId) {
        commentRepository.findById(commentId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        commentRepository.deleteById(commentId);
    }

    // ── 대화 관리 ──────────────────────────────────────
    @Transactional(readOnly = true)
    public Page<AdminConversationResponse> getConversations(int page, int size, String keyword) {
        PageRequest pageable = PageRequest.of(page, size, Sort.by("updatedAt").descending());
        Page<Conversation> convs;
        if (keyword != null && !keyword.isBlank()) {
            convs = conversationRepository.findByUser1NicknameContainingOrUser2NicknameContaining(keyword, keyword, pageable);
        } else {
            convs = conversationRepository.findAll(pageable);
        }
        return convs.map(c -> AdminConversationResponse.from(c, false));
    }

    @Transactional(readOnly = true)
    public AdminConversationResponse getConversationDetail(Long convId) {
        Conversation conv = conversationRepository.findById(convId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        return AdminConversationResponse.from(conv, true);
    }

    public void deleteConversation(Long convId) {
        conversationRepository.findById(convId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        conversationRepository.deleteById(convId);
    }

    // ── 워크스페이스 관리 ──────────────────────────────
    @Transactional(readOnly = true)
    public Page<WorkspaceSummaryResponse> getWorkspaces(int page, int size, String keyword) {
        PageRequest pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        if (keyword != null && !keyword.isBlank()) {
            return teamWorkspaceRepository.findByTitleContaining(keyword, pageable)
                    .map(WorkspaceSummaryResponse::from);
        }
        return teamWorkspaceRepository.findAll(pageable).map(WorkspaceSummaryResponse::from);
    }

    @Transactional(readOnly = true)
    public AdminWorkspaceDetailResponse getWorkspaceDetail(Long workspaceId) {
        TeamWorkspace ws = teamWorkspaceRepository.findById(workspaceId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        var tasks = teamTaskRepository.findByWorkspaceIdOrderByCreatedAtAsc(workspaceId);
        var docs = teamPlanningDocRepository.findByWorkspaceIdOrderByUpdatedAtDesc(workspaceId);
        var messages = teamChatMessageRepository.findByWorkspaceIdOrderByCreatedAtAsc(workspaceId);
        return AdminWorkspaceDetailResponse.from(ws, tasks, docs, messages);
    }

    public void updateWorkspace(Long workspaceId, Map<String, Object> body) {
        TeamWorkspace ws = teamWorkspaceRepository.findById(workspaceId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        if (body.containsKey("title")) ws.setTitle((String) body.get("title"));
        if (body.containsKey("description")) ws.setDescription((String) body.get("description"));
    }

    public void deleteWorkspace(Long workspaceId) {
        TeamWorkspace ws = teamWorkspaceRepository.findById(workspaceId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        teamWorkspaceRepository.delete(ws);
    }

    public void removeWorkspaceMember(Long workspaceId, Long userId) {
        TeamWorkspaceMember member = teamWorkspaceMemberRepository
                .findByWorkspaceIdAndUserId(workspaceId, userId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        teamWorkspaceMemberRepository.delete(member);
    }

    public void deleteWorkspaceTask(Long workspaceId, Long taskId) {
        teamTaskRepository.findById(taskId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        teamTaskRepository.deleteById(taskId);
    }

    public void deleteWorkspaceDoc(Long workspaceId, Long docId) {
        teamPlanningDocRepository.findById(docId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        teamPlanningDocRepository.deleteById(docId);
    }

    public void deleteWorkspaceChatMessage(Long workspaceId, Long messageId) {
        teamChatMessageRepository.findById(messageId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        teamChatMessageRepository.deleteById(messageId);
    }
}
