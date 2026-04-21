package com.proshow.domain.recruit.controller;

import com.proshow.domain.recruit.dto.RecruitRequestResponse;
import com.proshow.domain.recruit.service.RecruitService;
import com.proshow.global.auth.UserPrincipal;
import com.proshow.global.exception.CustomException;
import com.proshow.global.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/requests")
@RequiredArgsConstructor
public class RequestController {

    private final RecruitService recruitService;

    @GetMapping("/received")
    public ResponseEntity<List<RecruitRequestResponse>> getReceivedRequests(
            @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        return ResponseEntity.ok(recruitService.getReceivedRequests(principal.getId()));
    }

    @GetMapping("/sent")
    public ResponseEntity<List<RecruitRequestResponse>> getSentRequests(
            @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        return ResponseEntity.ok(recruitService.getSentRequests(principal.getId()));
    }

    @PatchMapping("/{id}/accept")
    public ResponseEntity<Void> acceptRequest(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        recruitService.acceptRequest(id, principal.getId());
        return ResponseEntity.ok().build();
    }

    @PatchMapping("/{id}/reject")
    public ResponseEntity<Void> rejectRequest(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        recruitService.rejectRequest(id, principal.getId());
        return ResponseEntity.ok().build();
    }
}
