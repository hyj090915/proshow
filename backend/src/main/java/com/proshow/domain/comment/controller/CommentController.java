package com.proshow.domain.comment.controller;

import com.proshow.domain.comment.dto.CommentCreateRequest;
import com.proshow.domain.comment.dto.CommentResponse;
import com.proshow.domain.comment.service.CommentService;
import com.proshow.global.auth.UserPrincipal;
import com.proshow.global.exception.CustomException;
import com.proshow.global.exception.ErrorCode;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projects/{projectId}/comments")
@RequiredArgsConstructor
public class CommentController {

    private final CommentService commentService;

    @GetMapping
    public ResponseEntity<List<CommentResponse>> getComments(@PathVariable Long projectId) {
        return ResponseEntity.ok(commentService.getComments(projectId));
    }

    @PostMapping
    public ResponseEntity<CommentResponse> createComment(
            @PathVariable Long projectId,
            @Valid @RequestBody CommentCreateRequest req,
            @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        return ResponseEntity.ok(commentService.createComment(projectId, principal.getId(), req));
    }

    @DeleteMapping("/{commentId}")
    public ResponseEntity<Void> deleteComment(
            @PathVariable Long projectId,
            @PathVariable Long commentId,
            @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        commentService.deleteComment(projectId, commentId, principal.getId());
        return ResponseEntity.noContent().build();
    }
}
