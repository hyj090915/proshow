package com.proshow.domain.auth.service;

import com.proshow.domain.auth.dto.LoginRequest;
import com.proshow.domain.auth.dto.RegisterRequest;
import com.proshow.domain.auth.entity.EmailVerification;
import com.proshow.domain.auth.repository.EmailVerificationRepository;
import com.proshow.domain.user.entity.User;
import com.proshow.domain.user.repository.UserRepository;
import com.proshow.global.auth.JwtTokenProvider;
import com.proshow.global.exception.CustomException;
import com.proshow.global.exception.ErrorCode;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class AuthService {

    private final UserRepository userRepository;
    private final EmailVerificationRepository emailVerificationRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final JavaMailSender mailSender;

    @Value("${app.email-domain}")
    private String allowedDomain;

    @Value("${app.frontend-url}")
    private String frontendUrl;

    @Value("${app.email-verification-enabled:true}")
    private boolean emailVerificationEnabled;

    public void register(RegisterRequest req) {
        if (!req.getEmail().endsWith("@" + allowedDomain)) {
            throw new CustomException(ErrorCode.INVALID_EMAIL_DOMAIN);
        }
        if (userRepository.existsByEmail(req.getEmail())) {
            throw new CustomException(ErrorCode.DUPLICATE_EMAIL);
        }
        if (userRepository.existsByNickname(req.getNickname())) {
            throw new CustomException(ErrorCode.DUPLICATE_NICKNAME);
        }

        String pw = req.getPassword();
        if (pw.length() < 8 || !pw.matches(".*[a-zA-Z].*") || !pw.matches(".*[0-9].*")) {
            throw new CustomException(ErrorCode.INVALID_CREDENTIALS);
        }

        User user = User.builder()
                .email(req.getEmail())
                .nickname(req.getNickname())
                .password(passwordEncoder.encode(req.getPassword()))
                .isVerified(false)
                .build();
        userRepository.save(user);

        if (!emailVerificationEnabled) {
            user.setVerified(true);
            return;
        }

        String token = UUID.randomUUID().toString();
        EmailVerification verification = EmailVerification.builder()
                .email(req.getEmail())
                .token(token)
                .expiresAt(LocalDateTime.now().plusHours(24))
                .build();
        emailVerificationRepository.save(verification);

        sendVerificationEmail(req.getEmail(), token);
    }

    private void sendVerificationEmail(String email, String token) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(email);
        message.setSubject("[ProShow] 이메일 인증을 완료해주세요");
        message.setText("아래 링크를 클릭하여 이메일 인증을 완료해주세요.\n\n"
                + frontendUrl + "/verify?token=" + token
                + "\n\n링크는 24시간 후 만료됩니다.");
        mailSender.send(message);
    }

    public void verifyEmail(String token) {
        EmailVerification verification = emailVerificationRepository.findByToken(token)
                .orElseThrow(() -> new CustomException(ErrorCode.INVALID_VERIFICATION_TOKEN));

        if (verification.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new CustomException(ErrorCode.INVALID_VERIFICATION_TOKEN);
        }

        User user = userRepository.findByEmail(verification.getEmail())
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        user.setVerified(true);
        emailVerificationRepository.delete(verification);
    }

    public void login(LoginRequest req, HttpServletResponse response) {
        User user = userRepository.findByEmail(req.getEmail())
                .orElseThrow(() -> new CustomException(ErrorCode.INVALID_CREDENTIALS));

        if (!passwordEncoder.matches(req.getPassword(), user.getPassword())) {
            throw new CustomException(ErrorCode.INVALID_CREDENTIALS);
        }
        if (!user.isVerified()) {
            throw new CustomException(ErrorCode.EMAIL_NOT_VERIFIED);
        }

        String accessToken = jwtTokenProvider.createAccessToken(user.getId());
        String refreshToken = jwtTokenProvider.createRefreshToken(user.getId());

        response.addCookie(jwtTokenProvider.createAccessCookie(accessToken));
        response.addCookie(jwtTokenProvider.createRefreshCookie(refreshToken));
    }

    public void logout(HttpServletResponse response) {
        response.addCookie(jwtTokenProvider.clearAccessCookie());
        response.addCookie(jwtTokenProvider.clearRefreshCookie());
    }
}
