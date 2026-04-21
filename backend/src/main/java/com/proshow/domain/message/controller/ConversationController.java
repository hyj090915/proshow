package com.proshow.domain.message.controller;

import com.proshow.domain.message.dto.ConversationResponse;
import com.proshow.domain.message.dto.MessageResponse;
import com.proshow.domain.message.dto.SendMessageRequest;
import com.proshow.domain.message.service.ConversationService;
import com.proshow.global.auth.UserPrincipal;
import com.proshow.global.exception.CustomException;
import com.proshow.global.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/conversations")
@RequiredArgsConstructor
public class ConversationController {

    private final ConversationService conversationService;

    // 대화방 열기 (없으면 생성)
    @PostMapping
    public ResponseEntity<ConversationResponse> getOrCreate(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam Long targetUserId) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        return ResponseEntity.ok(conversationService.getOrCreate(principal.getId(), targetUserId));
    }

    // 내 대화 목록
    @GetMapping
    public ResponseEntity<List<ConversationResponse>> getMyConversations(
            @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        return ResponseEntity.ok(conversationService.getMyConversations(principal.getId()));
    }

    // 메시지 목록 조회 + 읽음 처리
    @GetMapping("/{id}/messages")
    public ResponseEntity<List<MessageResponse>> getMessages(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        conversationService.markAsRead(id, principal.getId());
        return ResponseEntity.ok(conversationService.getMessages(id, principal.getId()));
    }

    // 메시지 전송
    @PostMapping("/{id}/messages")
    public ResponseEntity<MessageResponse> sendMessage(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody SendMessageRequest req) {
        if (principal == null) throw new CustomException(ErrorCode.UNAUTHORIZED);
        return ResponseEntity.ok(conversationService.sendMessage(id, principal.getId(), req.getContent()));
    }
}
