package com.proshow.domain.admin.controller;

import com.proshow.domain.admin.dto.AdminConversationResponse;
import com.proshow.domain.admin.dto.AdminStatsResponse;
import com.proshow.domain.admin.dto.AdminUserResponse;
import com.proshow.domain.admin.dto.AdminWorkspaceDetailResponse;
import com.proshow.domain.admin.service.AdminService;
import com.proshow.domain.workspace.dto.WorkspaceSummaryResponse;
import com.proshow.domain.project.dto.ProjectSummaryResponse;
import com.proshow.domain.recruit.dto.RecruitResponse;
import com.proshow.domain.user.entity.User;
import com.proshow.global.auth.UserPrincipal;
import com.proshow.global.exception.CustomException;
import com.proshow.global.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    private void checkAdmin(UserPrincipal principal) {
        if (principal == null || (!principal.getAuthorities().contains(new SimpleGrantedAuthority("ROLE_ADMIN"))
                && !principal.getAuthorities().contains(new SimpleGrantedAuthority("ROLE_SUPER_ADMIN")))) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
    }

    private boolean isSuperAdmin(UserPrincipal principal) {
        return principal != null && principal.getAuthorities()
                .contains(new SimpleGrantedAuthority("ROLE_SUPER_ADMIN"));
    }

    // ── 통계 ──────────────────────────────────────────
    @GetMapping("/stats")
    public ResponseEntity<AdminStatsResponse> getStats(@AuthenticationPrincipal UserPrincipal p) {
        checkAdmin(p);
        return ResponseEntity.ok(adminService.getStats());
    }

    // ── 회원 관리 ──────────────────────────────────────
    @GetMapping("/users")
    public ResponseEntity<Page<AdminUserResponse>> getUsers(
            @AuthenticationPrincipal UserPrincipal p,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String keyword) {
        checkAdmin(p);
        return ResponseEntity.ok(adminService.getUsers(page, size, keyword));
    }

    @DeleteMapping("/users/{userId}")
    public ResponseEntity<Void> deleteUser(
            @AuthenticationPrincipal UserPrincipal p,
            @PathVariable Long userId) {
        checkAdmin(p);
        adminService.deleteUser(userId, p.getId(), isSuperAdmin(p));
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/users/{userId}/role")
    public ResponseEntity<Void> changeUserRole(
            @AuthenticationPrincipal UserPrincipal p,
            @PathVariable Long userId,
            @RequestBody Map<String, String> body) {
        checkAdmin(p);
        adminService.changeUserRole(userId, p.getId(), isSuperAdmin(p), body.get("role"));
        return ResponseEntity.ok().build();
    }

    // ── 프로젝트 관리 ──────────────────────────────────
    @GetMapping("/projects")
    public ResponseEntity<Page<ProjectSummaryResponse>> getProjects(
            @AuthenticationPrincipal UserPrincipal p,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String keyword) {
        checkAdmin(p);
        return ResponseEntity.ok(adminService.getProjects(page, size, keyword));
    }

    @PatchMapping("/projects/{projectId}")
    public ResponseEntity<Void> updateProject(
            @AuthenticationPrincipal UserPrincipal p,
            @PathVariable Long projectId,
            @RequestBody Map<String, Object> body) {
        checkAdmin(p);
        adminService.updateProject(projectId, body);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/projects/{projectId}")
    public ResponseEntity<Void> deleteProject(
            @AuthenticationPrincipal UserPrincipal p,
            @PathVariable Long projectId) {
        checkAdmin(p);
        adminService.deleteProject(projectId);
        return ResponseEntity.noContent().build();
    }

    // ── 모집 글 관리 ──────────────────────────────────
    @GetMapping("/recruits")
    public ResponseEntity<Page<RecruitResponse>> getRecruits(
            @AuthenticationPrincipal UserPrincipal p,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String keyword) {
        checkAdmin(p);
        return ResponseEntity.ok(adminService.getRecruits(page, size, keyword));
    }

    @PatchMapping("/recruits/{recruitId}")
    public ResponseEntity<Void> updateRecruit(
            @AuthenticationPrincipal UserPrincipal p,
            @PathVariable Long recruitId,
            @RequestBody Map<String, Object> body) {
        checkAdmin(p);
        adminService.updateRecruit(recruitId, body);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/recruits/{recruitId}")
    public ResponseEntity<Void> deleteRecruit(
            @AuthenticationPrincipal UserPrincipal p,
            @PathVariable Long recruitId) {
        checkAdmin(p);
        adminService.deleteRecruit(recruitId);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/recruits/{recruitId}/close")
    public ResponseEntity<Void> closeRecruit(
            @AuthenticationPrincipal UserPrincipal p,
            @PathVariable Long recruitId) {
        checkAdmin(p);
        adminService.closeRecruit(recruitId);
        return ResponseEntity.ok().build();
    }

    // ── 댓글 관리 ──────────────────────────────────────
    @PatchMapping("/comments/{commentId}")
    public ResponseEntity<Void> updateComment(
            @AuthenticationPrincipal UserPrincipal p,
            @PathVariable Long commentId,
            @RequestBody Map<String, String> body) {
        checkAdmin(p);
        adminService.updateComment(commentId, body.get("content"));
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/comments/{commentId}")
    public ResponseEntity<Void> deleteComment(
            @AuthenticationPrincipal UserPrincipal p,
            @PathVariable Long commentId) {
        checkAdmin(p);
        adminService.deleteComment(commentId);
        return ResponseEntity.noContent().build();
    }

    // ── 대화 관리 ──────────────────────────────────────
    @GetMapping("/conversations")
    public ResponseEntity<Page<AdminConversationResponse>> getConversations(
            @AuthenticationPrincipal UserPrincipal p,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String keyword) {
        checkAdmin(p);
        return ResponseEntity.ok(adminService.getConversations(page, size, keyword));
    }

    @GetMapping("/conversations/{convId}")
    public ResponseEntity<AdminConversationResponse> getConversationDetail(
            @AuthenticationPrincipal UserPrincipal p,
            @PathVariable Long convId) {
        checkAdmin(p);
        return ResponseEntity.ok(adminService.getConversationDetail(convId));
    }

    @DeleteMapping("/conversations/{convId}")
    public ResponseEntity<Void> deleteConversation(
            @AuthenticationPrincipal UserPrincipal p,
            @PathVariable Long convId) {
        checkAdmin(p);
        adminService.deleteConversation(convId);
        return ResponseEntity.noContent().build();
    }

    // ── 워크스페이스 관리 ──────────────────────────────
    @GetMapping("/workspaces")
    public ResponseEntity<Page<WorkspaceSummaryResponse>> getWorkspaces(
            @AuthenticationPrincipal UserPrincipal p,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String keyword) {
        checkAdmin(p);
        return ResponseEntity.ok(adminService.getWorkspaces(page, size, keyword));
    }

    @GetMapping("/workspaces/{workspaceId}")
    public ResponseEntity<AdminWorkspaceDetailResponse> getWorkspaceDetail(
            @AuthenticationPrincipal UserPrincipal p,
            @PathVariable Long workspaceId) {
        checkAdmin(p);
        return ResponseEntity.ok(adminService.getWorkspaceDetail(workspaceId));
    }

    @PatchMapping("/workspaces/{workspaceId}")
    public ResponseEntity<Void> updateWorkspace(
            @AuthenticationPrincipal UserPrincipal p,
            @PathVariable Long workspaceId,
            @RequestBody Map<String, Object> body) {
        checkAdmin(p);
        adminService.updateWorkspace(workspaceId, body);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/workspaces/{workspaceId}")
    public ResponseEntity<Void> deleteWorkspace(
            @AuthenticationPrincipal UserPrincipal p,
            @PathVariable Long workspaceId) {
        checkAdmin(p);
        adminService.deleteWorkspace(workspaceId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/workspaces/{workspaceId}/members/{userId}")
    public ResponseEntity<Void> removeWorkspaceMember(
            @AuthenticationPrincipal UserPrincipal p,
            @PathVariable Long workspaceId,
            @PathVariable Long userId) {
        checkAdmin(p);
        adminService.removeWorkspaceMember(workspaceId, userId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/workspaces/{workspaceId}/tasks/{taskId}")
    public ResponseEntity<Void> deleteWorkspaceTask(
            @AuthenticationPrincipal UserPrincipal p,
            @PathVariable Long workspaceId,
            @PathVariable Long taskId) {
        checkAdmin(p);
        adminService.deleteWorkspaceTask(workspaceId, taskId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/workspaces/{workspaceId}/docs/{docId}")
    public ResponseEntity<Void> deleteWorkspaceDoc(
            @AuthenticationPrincipal UserPrincipal p,
            @PathVariable Long workspaceId,
            @PathVariable Long docId) {
        checkAdmin(p);
        adminService.deleteWorkspaceDoc(workspaceId, docId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/workspaces/{workspaceId}/chat/{messageId}")
    public ResponseEntity<Void> deleteWorkspaceChatMessage(
            @AuthenticationPrincipal UserPrincipal p,
            @PathVariable Long workspaceId,
            @PathVariable Long messageId) {
        checkAdmin(p);
        adminService.deleteWorkspaceChatMessage(workspaceId, messageId);
        return ResponseEntity.noContent().build();
    }
}
