package com.proshow.domain.like.controller;

import com.proshow.domain.like.service.LikeService;
import com.proshow.global.auth.UserPrincipal;
import com.proshow.global.exception.CustomException;
import com.proshow.global.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/projects")
@RequiredArgsConstructor
public class LikeController {

    private final LikeService likeService;

    @PostMapping("/{id}/like")
    public ResponseEntity<Map<String, Object>> toggleLike(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        return ResponseEntity.ok(likeService.toggleLike(id, principal.getId()));
    }
}
