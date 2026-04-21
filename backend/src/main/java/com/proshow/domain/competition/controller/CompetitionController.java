package com.proshow.domain.competition.controller;

import com.proshow.domain.competition.dto.*;
import com.proshow.domain.competition.service.CompetitionService;
import com.proshow.global.auth.UserPrincipal;
import com.proshow.global.exception.CustomException;
import com.proshow.global.exception.ErrorCode;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class CompetitionController {

    private final CompetitionService competitionService;

    // ─── 대회 공지 ────────────────────────────────────────────────────────

    @GetMapping("/competitions")
    public ResponseEntity<Page<CompetitionResponse>> getCompetitions(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String type) {
        return ResponseEntity.ok(competitionService.getCompetitions(page, size, status, type));
    }

    @GetMapping("/competitions/{id}")
    public ResponseEntity<CompetitionResponse> getCompetition(@PathVariable Long id) {
        return ResponseEntity.ok(competitionService.getCompetition(id));
    }

    @PostMapping("/competitions")
    public ResponseEntity<CompetitionResponse> createCompetition(
            @Valid @RequestBody CompetitionCreateRequest req,
            @AuthenticationPrincipal UserPrincipal principal) {
        requireAdmin(principal);
        return ResponseEntity.ok(competitionService.createCompetition(req, principal.getId()));
    }

    @PatchMapping("/competitions/{id}")
    public ResponseEntity<CompetitionResponse> updateCompetition(
            @PathVariable Long id,
            @RequestBody CompetitionCreateRequest req,
            @AuthenticationPrincipal UserPrincipal principal) {
        requireAdmin(principal);
        return ResponseEntity.ok(competitionService.updateCompetition(id, req));
    }

    @DeleteMapping("/competitions/{id}")
    public ResponseEntity<Void> deleteCompetition(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        requireAdmin(principal);
        competitionService.deleteCompetition(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/competitions/{id}/poster")
    public ResponseEntity<Map<String, String>> uploadPoster(
            @PathVariable Long id,
            @RequestParam MultipartFile file,
            @AuthenticationPrincipal UserPrincipal principal) {
        requireAdmin(principal);
        String url = competitionService.uploadPoster(id, file);
        return ResponseEntity.ok(Map.of("url", url));
    }

    // ─── 대회 팀 빌딩 ─────────────────────────────────────────────────────

    @GetMapping("/competition-teams")
    public ResponseEntity<List<CompetitionTeamResponse>> getAllTeams() {
        return ResponseEntity.ok(competitionService.getAllTeams());
    }

    @GetMapping("/competitions/{id}/teams")
    public ResponseEntity<List<CompetitionTeamResponse>> getTeams(@PathVariable Long id) {
        return ResponseEntity.ok(competitionService.getTeams(id));
    }

    @GetMapping("/competitions/{competitionId}/teams/{teamId}")
    public ResponseEntity<CompetitionTeamResponse> getTeam(@PathVariable Long teamId) {
        return ResponseEntity.ok(competitionService.getTeam(teamId));
    }

    @PostMapping("/competitions/{id}/teams")
    public ResponseEntity<CompetitionTeamResponse> createTeam(
            @PathVariable Long id,
            @Valid @RequestBody CompetitionTeamCreateRequest req,
            @AuthenticationPrincipal UserPrincipal principal) {
        requireAuth(principal);
        return ResponseEntity.ok(competitionService.createTeam(id, req, principal.getId()));
    }

    @PatchMapping("/competitions/{competitionId}/teams/{teamId}/close")
    public ResponseEntity<Void> closeTeam(
            @PathVariable Long teamId,
            @AuthenticationPrincipal UserPrincipal principal) {
        requireAuth(principal);
        competitionService.closeTeam(teamId, principal.getId());
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/competitions/{competitionId}/teams/{teamId}")
    public ResponseEntity<Void> deleteTeam(
            @PathVariable Long teamId,
            @AuthenticationPrincipal UserPrincipal principal) {
        requireAuth(principal);
        competitionService.deleteTeam(teamId, principal.getId());
        return ResponseEntity.noContent().build();
    }

    // ─── 팀 참여 요청 ─────────────────────────────────────────────────────

    @PostMapping("/competitions/{competitionId}/teams/{teamId}/requests")
    public ResponseEntity<Void> sendJoinRequest(
            @PathVariable Long teamId,
            @RequestBody CompetitionTeamRequestCreateRequest req,
            @AuthenticationPrincipal UserPrincipal principal) {
        requireAuth(principal);
        competitionService.sendJoinRequest(teamId, principal.getId(), req);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/competition-requests/received")
    public ResponseEntity<List<CompetitionTeamRequestResponse>> getReceivedRequests(
            @AuthenticationPrincipal UserPrincipal principal) {
        requireAuth(principal);
        return ResponseEntity.ok(competitionService.getReceivedRequests(principal.getId()));
    }

    @GetMapping("/competition-requests/sent")
    public ResponseEntity<List<CompetitionTeamRequestResponse>> getSentRequests(
            @AuthenticationPrincipal UserPrincipal principal) {
        requireAuth(principal);
        return ResponseEntity.ok(competitionService.getSentRequests(principal.getId()));
    }

    @PatchMapping("/competition-requests/{id}/accept")
    public ResponseEntity<Void> acceptRequest(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        requireAuth(principal);
        competitionService.acceptRequest(id, principal.getId());
        return ResponseEntity.ok().build();
    }

    @PatchMapping("/competition-requests/{id}/reject")
    public ResponseEntity<Void> rejectRequest(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        requireAuth(principal);
        competitionService.rejectRequest(id, principal.getId());
        return ResponseEntity.ok().build();
    }

    // ─── 헬퍼 ────────────────────────────────────────────────────────────

    private void requireAuth(UserPrincipal principal) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
    }

    private void requireAdmin(UserPrincipal principal) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        boolean isAdmin = principal.getAuthorities().contains(new SimpleGrantedAuthority("ROLE_ADMIN"))
                || principal.getAuthorities().contains(new SimpleGrantedAuthority("ROLE_SUPER_ADMIN"));
        if (!isAdmin) throw new CustomException(ErrorCode.FORBIDDEN);
    }
}
