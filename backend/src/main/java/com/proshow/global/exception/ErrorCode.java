package com.proshow.global.exception;

import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;

@Getter
@RequiredArgsConstructor
public enum ErrorCode {
    INVALID_EMAIL_DOMAIN(HttpStatus.BAD_REQUEST, "학교 이메일(@sc.gyo6.net)만 가입 가능합니다."),
    EMAIL_NOT_VERIFIED(HttpStatus.FORBIDDEN, "이메일 인증을 완료해주세요."),
    DUPLICATE_EMAIL(HttpStatus.CONFLICT, "이미 사용 중인 이메일입니다."),
    DUPLICATE_NICKNAME(HttpStatus.CONFLICT, "이미 사용 중인 닉네임입니다."),
    INVALID_CREDENTIALS(HttpStatus.UNAUTHORIZED, "이메일 또는 비밀번호가 올바르지 않습니다."),
    INVALID_VERIFICATION_TOKEN(HttpStatus.BAD_REQUEST, "유효하지 않거나 만료된 인증 토큰입니다."),
    TEAM_LEADER_REQUEST_NOT_ALLOWED(HttpStatus.BAD_REQUEST, "팀장끼리는 요청할 수 없습니다."),
    DUPLICATE_REQUEST(HttpStatus.CONFLICT, "이미 요청이 존재합니다."),
    SELF_REQUEST_NOT_ALLOWED(HttpStatus.BAD_REQUEST, "자기 자신에게 요청할 수 없습니다."),
    UNAUTHORIZED(HttpStatus.UNAUTHORIZED, "인증이 필요합니다."),
    FORBIDDEN(HttpStatus.FORBIDDEN, "권한이 없습니다."),
    NOT_FOUND(HttpStatus.NOT_FOUND, "리소스를 찾을 수 없습니다."),
    IMAGE_UPLOAD_FAILED(HttpStatus.INTERNAL_SERVER_ERROR, "이미지 업로드에 실패했습니다."),
    COMPETITION_CLOSED(HttpStatus.BAD_REQUEST, "마감된 대회입니다."),
    COMPETITION_TEAM_NOT_RECRUITING(HttpStatus.BAD_REQUEST, "모집 중인 팀이 아닙니다."),
    ALREADY_IN_TEAM(HttpStatus.CONFLICT, "이미 해당 대회에 팀이 있거나 팀원으로 등록되어 있습니다."),
    TEAM_FULL(HttpStatus.BAD_REQUEST, "팀 정원이 가득 찼습니다.");

    private final HttpStatus status;
    private final String message;
}
