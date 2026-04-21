package com.proshow.domain.auth.service;

import com.proshow.domain.auth.entity.EmailVerification;
import com.proshow.domain.auth.repository.EmailVerificationRepository;
import com.proshow.global.exception.CustomException;
import com.proshow.global.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class EmailVerificationService {

    private final EmailVerificationRepository emailVerificationRepository;
    private final JavaMailSender mailSender;

    public void resendVerification(String email, String frontendUrl) {
        String token = UUID.randomUUID().toString();
        EmailVerification verification = EmailVerification.builder()
                .email(email)
                .token(token)
                .expiresAt(LocalDateTime.now().plusHours(24))
                .build();
        emailVerificationRepository.save(verification);

        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(email);
        message.setSubject("[ProShow] 이메일 인증을 완료해주세요");
        message.setText("아래 링크를 클릭하여 이메일 인증을 완료해주세요.\n\n"
                + frontendUrl + "/verify?token=" + token
                + "\n\n링크는 24시간 후 만료됩니다.");
        mailSender.send(message);
    }
}
