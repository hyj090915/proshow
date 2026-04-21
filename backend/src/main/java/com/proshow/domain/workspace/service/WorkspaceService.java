package com.proshow.domain.workspace.service;

import com.proshow.domain.competition.entity.CompetitionTeam;
import com.proshow.domain.competition.entity.CompetitionTeamMember;
import com.proshow.domain.competition.repository.CompetitionTeamRepository;
import com.proshow.domain.recruit.entity.Recruit;
import com.proshow.domain.recruit.entity.RecruitRequest;
import com.proshow.domain.recruit.repository.RecruitRepository;
import com.proshow.domain.recruit.repository.RecruitRequestRepository;
import com.proshow.domain.user.entity.User;
import com.proshow.domain.user.repository.UserRepository;
import com.proshow.domain.workspace.dto.*;
import com.proshow.domain.workspace.entity.*;
import com.proshow.domain.workspace.repository.*;
import com.proshow.global.exception.CustomException;
import com.proshow.global.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import org.springframework.data.domain.Sort;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class WorkspaceService {

    private final TeamWorkspaceRepository workspaceRepository;
    private final TeamWorkspaceMemberRepository memberRepository;
    private final TeamChatMessageRepository chatRepository;
    private final TeamTaskRepository taskRepository;
    private final TeamPlanningDocRepository planningRepository;
    private final RecruitRepository recruitRepository;
    private final RecruitRequestRepository recruitRequestRepository;
    private final UserRepository userRepository;
    private final CompetitionTeamRepository competitionTeamRepository;

    // 팀 만들기 (recruit → workspace)
    public WorkspaceResponse createWorkspace(Long recruitId, Long userId) {
        Recruit recruit = recruitRepository.findById(recruitId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        if (!recruit.getAuthor().getId().equals(userId)) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
        // 이미 워크스페이스가 있으면 반환
        return workspaceRepository.findByRecruitId(recruitId)
                .map(WorkspaceResponse::from)
                .orElseGet(() -> {
                    TeamWorkspace workspace = TeamWorkspace.builder()
                            .recruit(recruit)
                            .title(recruit.getTitle())
                            .description(recruit.getDescription())
                            .build();

                    // 리더 추가
                    TeamWorkspaceMember leader = TeamWorkspaceMember.builder()
                            .workspace(workspace)
                            .user(recruit.getAuthor())
                            .role(TeamWorkspaceMember.MemberRole.LEADER)
                            .build();
                    workspace.getMembers().add(leader);

                    // ACCEPTED 요청자들 추가
                    recruitRequestRepository.findByRecruitIdAndStatus(recruitId, RecruitRequest.RequestStatus.ACCEPTED)
                            .forEach(req -> {
                                TeamWorkspaceMember member = TeamWorkspaceMember.builder()
                                        .workspace(workspace)
                                        .user(req.getSender())
                                        .role(TeamWorkspaceMember.MemberRole.MEMBER)
                                        .build();
                                workspace.getMembers().add(member);
                            });

                    // 모집글 마감 처리
                    recruit.setStatus(Recruit.RecruitStatus.CLOSED);

                    return WorkspaceResponse.from(workspaceRepository.save(workspace));
                });
    }

    // 대회 팀 → workspace
    public WorkspaceResponse createWorkspaceFromCompetitionTeam(Long teamId, Long userId) {
        CompetitionTeam team = competitionTeamRepository.findById(teamId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        if (!team.getLeader().getId().equals(userId)) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
        // 이미 워크스페이스가 있으면 반환
        return workspaceRepository.findByCompetitionTeamId(teamId)
                .map(WorkspaceResponse::from)
                .orElseGet(() -> {
                    TeamWorkspace workspace = TeamWorkspace.builder()
                            .competitionTeam(team)
                            .title(team.getName())
                            .description(team.getDescription())
                            .build();

                    for (CompetitionTeamMember m : team.getMembers()) {
                        TeamWorkspaceMember.MemberRole wsRole = m.getRole() == CompetitionTeamMember.MemberRole.LEADER
                                ? TeamWorkspaceMember.MemberRole.LEADER
                                : TeamWorkspaceMember.MemberRole.MEMBER;
                        workspace.getMembers().add(TeamWorkspaceMember.builder()
                                .workspace(workspace)
                                .user(m.getUser())
                                .role(wsRole)
                                .build());
                    }

                    // 팀 마감
                    team.setStatus(CompetitionTeam.TeamStatus.CLOSED);

                    return WorkspaceResponse.from(workspaceRepository.save(workspace));
                });
    }

    @Transactional(readOnly = true)
    public List<WorkspaceSummaryResponse> getMyWorkspaces(Long userId) {
        return workspaceRepository.findByMemberUserId(userId).stream()
                .map(WorkspaceSummaryResponse::from)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<WorkspaceSummaryResponse> getAllWorkspaces() {
        return workspaceRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt")).stream()
                .map(WorkspaceSummaryResponse::from)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public WorkspaceResponse getWorkspace(Long workspaceId, Long userId) {
        TeamWorkspace workspace = getAndCheckMember(workspaceId, userId);
        return WorkspaceResponse.from(workspace);
    }

    // ──────────── 채팅 ────────────
    @Transactional(readOnly = true)
    public List<TeamChatMessageResponse> getChatMessages(Long workspaceId, Long userId) {
        getAndCheckMember(workspaceId, userId);
        return chatRepository.findByWorkspaceIdOrderByCreatedAtAsc(workspaceId).stream()
                .map(TeamChatMessageResponse::from).collect(Collectors.toList());
    }

    public TeamChatMessageResponse sendChatMessage(Long workspaceId, Long senderId, String content) {
        TeamWorkspace workspace = getAndCheckMember(workspaceId, senderId);
        User sender = userRepository.findById(senderId).orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        TeamChatMessage msg = TeamChatMessage.builder()
                .workspace(workspace).sender(sender).content(content).build();
        return TeamChatMessageResponse.from(chatRepository.save(msg));
    }

    // ──────────── 칸반 ────────────
    @Transactional(readOnly = true)
    public List<TeamTaskResponse> getTasks(Long workspaceId, Long userId) {
        getAndCheckMember(workspaceId, userId);
        return taskRepository.findByWorkspaceIdOrderByCreatedAtAsc(workspaceId).stream()
                .map(TeamTaskResponse::from).collect(Collectors.toList());
    }

    public TeamTaskResponse createTask(Long workspaceId, Long userId, TeamTaskRequest req) {
        TeamWorkspace workspace = getAndCheckMember(workspaceId, userId);
        User assignee = null;
        if (req.getAssigneeId() != null) {
            assignee = userRepository.findById(req.getAssigneeId()).orElse(null);
        }
        TeamTask task = TeamTask.builder()
                .workspace(workspace)
                .title(req.getTitle())
                .description(req.getDescription())
                .assignee(assignee)
                .build();
        return TeamTaskResponse.from(taskRepository.save(task));
    }

    public TeamTaskResponse updateTask(Long workspaceId, Long taskId, Long userId, TeamTaskRequest req) {
        getAndCheckMember(workspaceId, userId);
        TeamTask task = taskRepository.findById(taskId).orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        if (req.getTitle() != null) task.setTitle(req.getTitle());
        if (req.getDescription() != null) task.setDescription(req.getDescription());
        if (req.getStatus() != null) task.setStatus(TeamTask.TaskStatus.valueOf(req.getStatus()));
        if (req.getAssigneeId() != null) {
            task.setAssignee(userRepository.findById(req.getAssigneeId()).orElse(null));
        }
        return TeamTaskResponse.from(task);
    }

    public void deleteTask(Long workspaceId, Long taskId, Long userId) {
        getAndCheckMember(workspaceId, userId);
        TeamTask task = taskRepository.findById(taskId).orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        taskRepository.delete(task);
    }

    // ──────────── 기획 문서 ────────────
    @Transactional(readOnly = true)
    public List<PlanningDocResponse> getPlanningDocs(Long workspaceId, Long userId) {
        getAndCheckMember(workspaceId, userId);
        return planningRepository.findByWorkspaceIdOrderByUpdatedAtDesc(workspaceId).stream()
                .map(PlanningDocResponse::from).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public PlanningDocResponse getPlanningDoc(Long workspaceId, Long docId, Long userId) {
        getAndCheckMember(workspaceId, userId);
        TeamPlanningDoc doc = planningRepository.findById(docId).orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        return PlanningDocResponse.from(doc);
    }

    public PlanningDocResponse createPlanningDoc(Long workspaceId, Long userId, PlanningDocRequest req) {
        TeamWorkspace workspace = getAndCheckMember(workspaceId, userId);
        User author = userRepository.findById(userId).orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        TeamPlanningDoc doc = TeamPlanningDoc.builder()
                .workspace(workspace).author(author)
                .title(req.getTitle()).content(req.getContent() != null ? req.getContent() : "")
                .build();
        return PlanningDocResponse.from(planningRepository.save(doc));
    }

    public PlanningDocResponse updatePlanningDoc(Long workspaceId, Long docId, Long userId, PlanningDocRequest req) {
        getAndCheckMember(workspaceId, userId);
        TeamPlanningDoc doc = planningRepository.findById(docId).orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        if (req.getTitle() != null) doc.setTitle(req.getTitle());
        if (req.getContent() != null) doc.setContent(req.getContent());
        return PlanningDocResponse.from(doc);
    }

    public void deletePlanningDoc(Long workspaceId, Long docId, Long userId) {
        getAndCheckMember(workspaceId, userId);
        TeamPlanningDoc doc = planningRepository.findById(docId).orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        planningRepository.delete(doc);
    }

    // ──────────── 멤버 관리 ────────────
    public WorkspaceResponse addMember(Long workspaceId, Long leaderId, Long targetUserId) {
        TeamWorkspace workspace = workspaceRepository.findById(workspaceId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));

        boolean isLeader = workspace.getMembers().stream()
                .anyMatch(m -> m.getUser().getId().equals(leaderId) && m.getRole() == TeamWorkspaceMember.MemberRole.LEADER);
        if (!isLeader) throw new CustomException(ErrorCode.FORBIDDEN);

        boolean alreadyMember = workspace.getMembers().stream()
                .anyMatch(m -> m.getUser().getId().equals(targetUserId));
        if (alreadyMember) throw new CustomException(ErrorCode.DUPLICATE_REQUEST);

        User target = userRepository.findById(targetUserId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));

        TeamWorkspaceMember member = TeamWorkspaceMember.builder()
                .workspace(workspace).user(target)
                .role(TeamWorkspaceMember.MemberRole.MEMBER)
                .build();
        workspace.getMembers().add(member);
        return WorkspaceResponse.from(workspaceRepository.save(workspace));
    }

    public void removeMember(Long workspaceId, Long leaderId, Long targetUserId) {
        TeamWorkspace workspace = workspaceRepository.findById(workspaceId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));

        boolean isLeader = workspace.getMembers().stream()
                .anyMatch(m -> m.getUser().getId().equals(leaderId) && m.getRole() == TeamWorkspaceMember.MemberRole.LEADER);
        if (!isLeader) throw new CustomException(ErrorCode.FORBIDDEN);

        if (leaderId.equals(targetUserId)) throw new CustomException(ErrorCode.SELF_REQUEST_NOT_ALLOWED);

        TeamWorkspaceMember toRemove = workspace.getMembers().stream()
                .filter(m -> m.getUser().getId().equals(targetUserId))
                .findFirst()
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        workspace.getMembers().remove(toRemove);
        memberRepository.delete(toRemove);
    }

    // ──────────── 내부 헬퍼 ────────────
    public TeamWorkspace getAndCheckMember(Long workspaceId, Long userId) {
        TeamWorkspace workspace = workspaceRepository.findById(workspaceId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        boolean isMember = workspace.getMembers().stream()
                .anyMatch(m -> m.getUser().getId().equals(userId));
        if (!isMember) {
            // 관리자(ADMIN, SUPER_ADMIN)는 모든 워크스페이스 접근 가능
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
            boolean isAdmin = user.getRole() == com.proshow.domain.user.entity.User.Role.ADMIN
                    || user.getRole() == com.proshow.domain.user.entity.User.Role.SUPER_ADMIN;
            if (!isAdmin) throw new CustomException(ErrorCode.FORBIDDEN);
        }
        return workspace;
    }
}
