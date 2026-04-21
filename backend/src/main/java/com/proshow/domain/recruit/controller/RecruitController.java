package com.proshow.domain.recruit.controller;

import com.proshow.domain.recruit.dto.*;
import com.proshow.domain.recruit.service.RecruitService;
import com.proshow.global.auth.UserPrincipal;
import com.proshow.global.exception.CustomException;
import com.proshow.global.exception.ErrorCode;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/recruits")
@RequiredArgsConstructor
public class RecruitController {

    private final RecruitService recruitService;

    @GetMapping
    public ResponseEntity<Page<RecruitResponse>> getRecruits(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size,
            @RequestParam(required = false) String status) {
        return ResponseEntity.ok(recruitService.getRecruits(page, size, status));
    }

    @GetMapping("/{id}")
    public ResponseEntity<RecruitResponse> getRecruit(@PathVariable Long id) {
        return ResponseEntity.ok(recruitService.getRecruit(id));
    }

    @PostMapping
    public ResponseEntity<RecruitResponse> createRecruit(
            @Valid @RequestBody RecruitCreateRequest req,
            @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        return ResponseEntity.ok(recruitService.createRecruit(req, principal.getId()));
    }

    @PatchMapping("/{id}/close")
    public ResponseEntity<Void> closeRecruit(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        recruitService.closeRecruit(id, principal.getId());
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteRecruit(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        recruitService.deleteRecruit(id, principal.getId());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/requests")
    public ResponseEntity<Void> sendRequest(
            @PathVariable Long id,
            @RequestBody RecruitRequestCreateRequest req,
            @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        recruitService.sendRequest(id, principal.getId(), req);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/requests/received")
    public ResponseEntity<List<RecruitRequestResponse>> getReceivedRequests(
            @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        return ResponseEntity.ok(recruitService.getReceivedRequests(principal.getId()));
    }

    @GetMapping("/requests/sent")
    public ResponseEntity<List<RecruitRequestResponse>> getSentRequests(
            @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        return ResponseEntity.ok(recruitService.getSentRequests(principal.getId()));
    }
}
