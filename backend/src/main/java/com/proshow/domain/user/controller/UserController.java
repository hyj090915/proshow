package com.proshow.domain.user.controller;

import com.proshow.domain.project.dto.ProjectSummaryResponse;
import com.proshow.domain.project.repository.ProjectRepository;
import com.proshow.domain.user.dto.UpdateProfileRequest;
import com.proshow.domain.user.dto.UserProfileResponse;
import com.proshow.domain.user.service.UserService;
import com.proshow.global.auth.UserPrincipal;
import com.proshow.global.exception.CustomException;
import com.proshow.global.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final ProjectRepository projectRepository;

    @GetMapping("/search")
    public ResponseEntity<List<UserProfileResponse>> search(@RequestParam String q) {
        return ResponseEntity.ok(userService.searchUsers(q));
    }

    @GetMapping("/{id}")
    public ResponseEntity<UserProfileResponse> getProfile(@PathVariable Long id) {
        return ResponseEntity.ok(userService.getProfile(id));
    }

    @PatchMapping("/me")
    public ResponseEntity<UserProfileResponse> updateProfile(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody UpdateProfileRequest req) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        return ResponseEntity.ok(userService.updateProfile(principal.getId(), req));
    }

    @GetMapping("/{id}/projects")
    public ResponseEntity<List<ProjectSummaryResponse>> getUserProjects(@PathVariable Long id) {
        List<ProjectSummaryResponse> projects = projectRepository.findByMembersUserIdOrderByCreatedAtDesc(id)
                .stream().map(ProjectSummaryResponse::from).toList();
        return ResponseEntity.ok(projects);
    }

    @PatchMapping("/me/image")
    public ResponseEntity<Map<String, String>> uploadProfileImage(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam MultipartFile file) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        String url = userService.uploadProfileImage(principal.getId(), file);
        return ResponseEntity.ok(Map.of("url", url));
    }
}
