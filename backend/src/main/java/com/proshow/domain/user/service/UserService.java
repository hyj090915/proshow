package com.proshow.domain.user.service;

import com.cloudinary.Cloudinary;
import com.proshow.domain.user.dto.UpdateProfileRequest;
import com.proshow.domain.user.dto.UserProfileResponse;
import com.proshow.domain.user.entity.User;
import com.proshow.domain.user.entity.UserTechStack;
import com.proshow.domain.user.repository.UserRepository;
import com.proshow.global.exception.CustomException;
import com.proshow.global.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class UserService {

    private final UserRepository userRepository;
    private final Cloudinary cloudinary;

    @Value("${cloudinary.cloud-name}")
    private String cloudinaryCloudName;

    @Value("${app.upload-dir:uploads}")
    private String uploadDir;

    @Transactional(readOnly = true)
    public UserProfileResponse getProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        return UserProfileResponse.from(user);
    }

    @Transactional(readOnly = true)
    public List<UserProfileResponse> searchUsers(String q) {
        return userRepository.searchByNicknameOrEmail(q).stream()
                .map(UserProfileResponse::from)
                .collect(Collectors.toList());
    }

    public UserProfileResponse updateProfile(Long userId, UpdateProfileRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));

        if (req.getNickname() != null && !req.getNickname().equals(user.getNickname())) {
            if (userRepository.existsByNickname(req.getNickname())) {
                throw new CustomException(ErrorCode.DUPLICATE_NICKNAME);
            }
            user.setNickname(req.getNickname());
        }
        if (req.getBio() != null) {
            user.setBio(req.getBio());
        }
        if (req.getTechStacks() != null) {
            user.getTechStacks().clear();
            req.getTechStacks().forEach(name -> {
                UserTechStack ts = UserTechStack.builder().user(user).name(name).build();
                user.getTechStacks().add(ts);
            });
        }
        if (req.getGrade() != null) {
            user.setGrade(req.getGrade());
        }
        if (req.getClassNum() != null) {
            user.setClassNum(req.getClassNum());
        }

        return UserProfileResponse.from(user);
    }

    public String uploadProfileImage(Long userId, MultipartFile file) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        try {
            String url;
            if ("dummy".equals(cloudinaryCloudName)) {
                // 로컬 파일 저장 (Cloudinary 미설정 시)
                String ext = getExtension(file.getOriginalFilename());
                String filename = "user_" + userId + "_" + UUID.randomUUID().toString().substring(0, 8) + ext;
                Path dir = Paths.get(uploadDir);
                Files.createDirectories(dir);
                Files.write(dir.resolve(filename), file.getBytes());
                url = "/uploads/" + filename;
            } else {
                @SuppressWarnings("unchecked")
                Map<String, Object> result = cloudinary.uploader().upload(file.getBytes(),
                        Map.of("folder", "proshow/users", "public_id", "user_" + userId));
                url = (String) result.get("secure_url");
            }
            user.setProfileImageUrl(url);
            return url;
        } catch (IOException e) {
            throw new CustomException(ErrorCode.IMAGE_UPLOAD_FAILED);
        }
    }

    private String getExtension(String filename) {
        if (filename == null || !filename.contains(".")) return ".jpg";
        return filename.substring(filename.lastIndexOf('.'));
    }
}
