package com.proshow.domain.project.controller;

import com.proshow.domain.project.dto.*;
import com.proshow.domain.project.service.ProjectService;
import com.proshow.global.auth.UserPrincipal;
import com.proshow.global.exception.CustomException;
import com.proshow.global.exception.ErrorCode;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/projects")
@RequiredArgsConstructor
public class ProjectController {

    private final ProjectService projectService;

    @GetMapping
    public ResponseEntity<Page<ProjectSummaryResponse>> getProjects(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size,
            @RequestParam(required = false) String techStack,
            @RequestParam(required = false) String type,
            @RequestParam(defaultValue = "latest") String sort) {
        return ResponseEntity.ok(projectService.getProjects(page, size, techStack, type, sort));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProjectResponse> getProject(@PathVariable Long id) {
        return ResponseEntity.ok(projectService.getProject(id));
    }

    @PostMapping
    public ResponseEntity<ProjectResponse> createProject(
            @Valid @RequestBody ProjectCreateRequest req,
            @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        return ResponseEntity.ok(projectService.createProject(req, principal.getId()));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<ProjectResponse> updateProject(
            @PathVariable Long id,
            @RequestBody ProjectUpdateRequest req,
            @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        return ResponseEntity.ok(projectService.updateProject(id, req, principal.getId()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProject(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        projectService.deleteProject(id, principal.getId());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/image")
    public ResponseEntity<Map<String, String>> uploadThumbnail(
            @PathVariable Long id,
            @RequestParam MultipartFile file,
            @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        String url = projectService.uploadThumbnail(id, file, principal.getId());
        return ResponseEntity.ok(Map.of("url", url));
    }

    @PostMapping("/{id}/images")
    public ResponseEntity<List<String>> uploadImages(
            @PathVariable Long id,
            @RequestParam List<MultipartFile> files,
            @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        return ResponseEntity.ok(projectService.uploadImages(id, files, principal.getId()));
    }

    @GetMapping("/{id}/chat")
    public ResponseEntity<List<ProjectChatMessageResponse>> getChatMessages(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        return ResponseEntity.ok(projectService.getChatMessages(id, principal.getId()));
    }

    @PostMapping("/{id}/chat")
    public ResponseEntity<ProjectChatMessageResponse> sendChatMessage(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody java.util.Map<String, String> body) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        return ResponseEntity.ok(projectService.sendChatMessage(id, principal.getId(), body.get("content")));
    }
}
