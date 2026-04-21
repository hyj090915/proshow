package com.proshow.domain.workspace.controller;

import com.proshow.domain.project.dto.ProjectCreateRequest;
import com.proshow.domain.project.dto.ProjectResponse;
import com.proshow.domain.project.service.ProjectService;
import com.proshow.domain.workspace.dto.*;
import com.proshow.domain.workspace.entity.TeamWorkspace;
import com.proshow.domain.workspace.entity.TeamWorkspaceMember;
import com.proshow.domain.workspace.service.WorkspaceService;
import com.proshow.global.auth.UserPrincipal;
import com.proshow.global.exception.CustomException;
import com.proshow.global.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequiredArgsConstructor
public class WorkspaceController {

    private final WorkspaceService workspaceService;
    private final ProjectService projectService;

    // 팀 만들기 (recruit → workspace)
    @PostMapping("/api/recruits/{recruitId}/workspace")
    public ResponseEntity<WorkspaceResponse> createWorkspace(
            @PathVariable Long recruitId,
            @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        return ResponseEntity.ok(workspaceService.createWorkspace(recruitId, principal.getId()));
    }

    // 대회 팀 → workspace
    @PostMapping("/api/competition-teams/{teamId}/workspace")
    public ResponseEntity<WorkspaceResponse> createWorkspaceFromCompetitionTeam(
            @PathVariable Long teamId,
            @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        return ResponseEntity.ok(workspaceService.createWorkspaceFromCompetitionTeam(teamId, principal.getId()));
    }

    // 워크스페이스 목록 (관리자: 전체, 일반: 내 것만)
    @GetMapping("/api/workspaces")
    public ResponseEntity<List<WorkspaceSummaryResponse>> getWorkspaces(
            @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        boolean isAdmin = principal.getAuthorities().contains(new SimpleGrantedAuthority("ROLE_ADMIN"))
                || principal.getAuthorities().contains(new SimpleGrantedAuthority("ROLE_SUPER_ADMIN"));
        if (isAdmin) {
            return ResponseEntity.ok(workspaceService.getAllWorkspaces());
        }
        return ResponseEntity.ok(workspaceService.getMyWorkspaces(principal.getId()));
    }

    // 워크스페이스 상세
    @GetMapping("/api/workspaces/{id}")
    public ResponseEntity<WorkspaceResponse> getWorkspace(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        return ResponseEntity.ok(workspaceService.getWorkspace(id, principal.getId()));
    }

    // 채팅
    @GetMapping("/api/workspaces/{id}/chat")
    public ResponseEntity<List<TeamChatMessageResponse>> getChatMessages(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        return ResponseEntity.ok(workspaceService.getChatMessages(id, principal.getId()));
    }

    @PostMapping("/api/workspaces/{id}/chat")
    public ResponseEntity<TeamChatMessageResponse> sendChatMessage(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody Map<String, String> body) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        return ResponseEntity.ok(workspaceService.sendChatMessage(id, principal.getId(), body.get("content")));
    }

    // 칸반 태스크
    @GetMapping("/api/workspaces/{id}/tasks")
    public ResponseEntity<List<TeamTaskResponse>> getTasks(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        return ResponseEntity.ok(workspaceService.getTasks(id, principal.getId()));
    }

    @PostMapping("/api/workspaces/{id}/tasks")
    public ResponseEntity<TeamTaskResponse> createTask(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody TeamTaskRequest req) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        return ResponseEntity.ok(workspaceService.createTask(id, principal.getId(), req));
    }

    @PatchMapping("/api/workspaces/{id}/tasks/{taskId}")
    public ResponseEntity<TeamTaskResponse> updateTask(
            @PathVariable Long id,
            @PathVariable Long taskId,
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody TeamTaskRequest req) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        return ResponseEntity.ok(workspaceService.updateTask(id, taskId, principal.getId(), req));
    }

    @DeleteMapping("/api/workspaces/{id}/tasks/{taskId}")
    public ResponseEntity<Void> deleteTask(
            @PathVariable Long id,
            @PathVariable Long taskId,
            @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        workspaceService.deleteTask(id, taskId, principal.getId());
        return ResponseEntity.noContent().build();
    }

    // 기획 문서
    @GetMapping("/api/workspaces/{id}/docs")
    public ResponseEntity<List<PlanningDocResponse>> getDocs(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        return ResponseEntity.ok(workspaceService.getPlanningDocs(id, principal.getId()));
    }

    @GetMapping("/api/workspaces/{id}/docs/{docId}")
    public ResponseEntity<PlanningDocResponse> getDoc(
            @PathVariable Long id,
            @PathVariable Long docId,
            @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        return ResponseEntity.ok(workspaceService.getPlanningDoc(id, docId, principal.getId()));
    }

    @PostMapping("/api/workspaces/{id}/docs")
    public ResponseEntity<PlanningDocResponse> createDoc(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody PlanningDocRequest req) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        return ResponseEntity.ok(workspaceService.createPlanningDoc(id, principal.getId(), req));
    }

    @PatchMapping("/api/workspaces/{id}/docs/{docId}")
    public ResponseEntity<PlanningDocResponse> updateDoc(
            @PathVariable Long id,
            @PathVariable Long docId,
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody PlanningDocRequest req) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        return ResponseEntity.ok(workspaceService.updatePlanningDoc(id, docId, principal.getId(), req));
    }

    @DeleteMapping("/api/workspaces/{id}/docs/{docId}")
    public ResponseEntity<Void> deleteDoc(
            @PathVariable Long id,
            @PathVariable Long docId,
            @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        workspaceService.deletePlanningDoc(id, docId, principal.getId());
        return ResponseEntity.noContent().build();
    }

    // 멤버 초대
    @PostMapping("/api/workspaces/{id}/members")
    public ResponseEntity<WorkspaceResponse> addMember(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody Map<String, Object> body) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        Long targetUserId = Long.valueOf(body.get("userId").toString());
        return ResponseEntity.ok(workspaceService.addMember(id, principal.getId(), targetUserId));
    }

    // 멤버 퇴장
    @DeleteMapping("/api/workspaces/{id}/members/{userId}")
    public ResponseEntity<Void> removeMember(
            @PathVariable Long id,
            @PathVariable Long userId,
            @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        workspaceService.removeMember(id, principal.getId(), userId);
        return ResponseEntity.noContent().build();
    }

    // 프로젝트 공개 (showcase에 올리기)
    @PostMapping("/api/workspaces/{id}/publish")
    public ResponseEntity<ProjectResponse> publish(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody(required = false) Map<String, Object> body) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);

        TeamWorkspace workspace = workspaceService.getAndCheckMember(id, principal.getId());

        // 리더 여부 확인
        boolean isLeader = workspace.getMembers().stream()
                .anyMatch(m -> m.getUser().getId().equals(principal.getId())
                        && m.getRole() == TeamWorkspaceMember.MemberRole.LEADER);
        if (!isLeader) throw new CustomException(ErrorCode.FORBIDDEN);

        // 요청 바디에서 공개 정보 추출
        String title = body != null && body.get("title") != null
                ? (String) body.get("title") : workspace.getTitle();
        String description = body != null && body.get("description") != null
                ? (String) body.get("description")
                : (workspace.getDescription() != null ? workspace.getDescription() : "");

        @SuppressWarnings("unchecked")
        List<String> techStacks = body != null && body.get("techStacks") != null
                ? (List<String>) body.get("techStacks") : List.of();

        // 팀원을 ProjectMember로 변환 (리더 제외)
        List<ProjectCreateRequest.MemberInput> members = workspace.getMembers().stream()
                .filter(m -> !m.getUser().getId().equals(principal.getId()))
                .map(m -> {
                    ProjectCreateRequest.MemberInput mi = new ProjectCreateRequest.MemberInput();
                    mi.setUserId(m.getUser().getId());
                    mi.setPart(m.getRole().name());
                    return mi;
                }).collect(Collectors.toList());

        ProjectCreateRequest req = new ProjectCreateRequest();
        req.setTitle(title);
        req.setDescription(description);
        req.setType("TEAM");
        req.setTechStacks(techStacks);
        req.setMembers(members);

        // 워크스페이스 상태를 PUBLISHED로 변경
        workspace.setStatus(TeamWorkspace.WorkspaceStatus.PUBLISHED);

        return ResponseEntity.ok(projectService.createProject(req, principal.getId()));
    }
}
