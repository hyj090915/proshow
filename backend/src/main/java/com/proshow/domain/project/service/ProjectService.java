package com.proshow.domain.project.service;

import com.cloudinary.Cloudinary;
import com.proshow.domain.project.dto.*;
import com.proshow.domain.project.entity.*;
import com.proshow.domain.project.repository.*;
import com.proshow.domain.user.entity.User;
import com.proshow.domain.user.repository.UserRepository;
import com.proshow.global.exception.CustomException;
import com.proshow.global.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final ProjectMemberRepository projectMemberRepository;
    private final ProjectTechStackRepository projectTechStackRepository;
    private final ProjectImageRepository projectImageRepository;
    private final ProjectChatMessageRepository projectChatMessageRepository;
    private final UserRepository userRepository;
    private final Cloudinary cloudinary;

    @Value("${cloudinary.cloud-name}")
    private String cloudinaryCloudName;

    @Value("${app.upload-dir:uploads}")
    private String uploadDir;

    @Transactional(readOnly = true)
    public Page<ProjectSummaryResponse> getProjects(int page, int size, String techStack,
                                                     String type, String sort) {
        Pageable pageable = PageRequest.of(page, size,
                "likes".equals(sort) ? Sort.by("likeCount").descending()
                                     : Sort.by("createdAt").descending());
        Page<Project> projects;
        if (techStack != null && !techStack.isBlank()) {
            projects = projectRepository.findByTechStack(techStack, pageable);
        } else if (type != null && !type.isBlank()) {
            projects = projectRepository.findByType(Project.ProjectType.valueOf(type), pageable);
        } else {
            projects = projectRepository.findAll(pageable);
        }
        return projects.map(ProjectSummaryResponse::from);
    }

    @Transactional(readOnly = true)
    public ProjectResponse getProject(Long id) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        return ProjectResponse.from(project);
    }

    public ProjectResponse createProject(ProjectCreateRequest req, Long authorId) {
        User author = userRepository.findById(authorId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));

        Project project = Project.builder()
                .author(author)
                .title(req.getTitle())
                .description(req.getDescription())
                .deployUrl(req.getDeployUrl())
                .githubUrl(req.getGithubUrl())
                .videoUrl(req.getVideoUrl())
                .type(Project.ProjectType.valueOf(req.getType()))
                .startDate(req.getStartDate())
                .endDate(req.getEndDate())
                .build();

        if (req.getTechStacks() != null) {
            req.getTechStacks().forEach(name -> {
                ProjectTechStack ts = ProjectTechStack.builder().project(project).name(name).build();
                project.getTechStacks().add(ts);
            });
        }

        ProjectMember leaderMember = ProjectMember.builder()
                .project(project).user(author)
                .role(ProjectMember.MemberRole.LEADER)
                .part("LEADER")
                .build();
        project.getMembers().add(leaderMember);

        if (req.getMembers() != null) {
            req.getMembers().forEach(m -> {
                ProjectMember.ProjectMemberBuilder builder = ProjectMember.builder()
                        .project(project)
                        .role(ProjectMember.MemberRole.MEMBER)
                        .part(m.getPart() != null ? m.getPart() : "");
                if (m.getUserId() != null) {
                    User member = userRepository.findById(m.getUserId())
                            .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
                    builder.user(member);
                } else {
                    builder.displayName(m.getDisplayName());
                }
                project.getMembers().add(builder.build());
            });
        }

        return ProjectResponse.from(projectRepository.save(project));
    }

    public ProjectResponse updateProject(Long projectId, ProjectUpdateRequest req, Long userId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        if (!project.getAuthor().getId().equals(userId)) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
        if (req.getTitle() != null) project.setTitle(req.getTitle());
        if (req.getDescription() != null) project.setDescription(req.getDescription());
        if (req.getDeployUrl() != null) project.setDeployUrl(req.getDeployUrl());
        if (req.getGithubUrl() != null) project.setGithubUrl(req.getGithubUrl());
        if (req.getType() != null) project.setType(Project.ProjectType.valueOf(req.getType()));
        if (req.getStartDate() != null) project.setStartDate(req.getStartDate());
        if (req.getEndDate() != null) project.setEndDate(req.getEndDate());
        if (req.getTechStacks() != null) {
            project.getTechStacks().clear();
            req.getTechStacks().forEach(name -> {
                ProjectTechStack ts = ProjectTechStack.builder().project(project).name(name).build();
                project.getTechStacks().add(ts);
            });
        }
        return ProjectResponse.from(project);
    }

    public String uploadThumbnail(Long projectId, MultipartFile file, Long userId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        if (!project.getAuthor().getId().equals(userId)) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
        try {
            String url;
            if ("dummy".equals(cloudinaryCloudName)) {
                String ext = getExtension(file.getOriginalFilename());
                String filename = "project_" + projectId + "_" + UUID.randomUUID().toString().substring(0, 8) + ext;
                Path dir = Paths.get(uploadDir);
                Files.createDirectories(dir);
                Files.write(dir.resolve(filename), file.getBytes());
                url = "/uploads/" + filename;
            } else {
                @SuppressWarnings("unchecked")
                Map<String, Object> result = cloudinary.uploader().upload(file.getBytes(),
                        Map.of("folder", "proshow/projects", "public_id", "project_" + projectId));
                url = (String) result.get("secure_url");
            }
            project.setThumbnailUrl(url);
            return url;
        } catch (IOException e) {
            throw new CustomException(ErrorCode.IMAGE_UPLOAD_FAILED);
        }
    }

    public List<String> uploadImages(Long projectId, List<MultipartFile> files, Long userId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        if (!project.getAuthor().getId().equals(userId)) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
        List<String> urls = new ArrayList<>();
        int order = project.getImages().size();
        for (MultipartFile file : files) {
            try {
                String url;
                if ("dummy".equals(cloudinaryCloudName)) {
                    String ext = getExtension(file.getOriginalFilename());
                    String filename = "project_" + projectId + "_img_" + UUID.randomUUID().toString().substring(0, 8) + ext;
                    Path dir = Paths.get(uploadDir);
                    Files.createDirectories(dir);
                    Files.write(dir.resolve(filename), file.getBytes());
                    url = "/uploads/" + filename;
                } else {
                    @SuppressWarnings("unchecked")
                    Map<String, Object> result = cloudinary.uploader().upload(file.getBytes(),
                            Map.of("folder", "proshow/projects"));
                    url = (String) result.get("secure_url");
                }
                ProjectImage image = ProjectImage.builder()
                        .project(project).url(url).sortOrder(order++).build();
                projectImageRepository.save(image);
                urls.add(url);
            } catch (IOException e) {
                throw new CustomException(ErrorCode.IMAGE_UPLOAD_FAILED);
            }
        }
        return urls;
    }

    @Transactional(readOnly = true)
    public List<ProjectChatMessageResponse> getChatMessages(Long projectId, Long userId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        boolean isMember = project.getMembers().stream()
                .anyMatch(m -> m.getUser() != null && m.getUser().getId().equals(userId));
        if (!isMember) throw new CustomException(ErrorCode.FORBIDDEN);
        return projectChatMessageRepository.findByProjectIdOrderByCreatedAtAsc(projectId)
                .stream().map(ProjectChatMessageResponse::from).collect(Collectors.toList());
    }

    public ProjectChatMessageResponse sendChatMessage(Long projectId, Long senderId, String content) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        boolean isMember = project.getMembers().stream()
                .anyMatch(m -> m.getUser() != null && m.getUser().getId().equals(senderId));
        if (!isMember) throw new CustomException(ErrorCode.FORBIDDEN);
        User sender = userRepository.findById(senderId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        ProjectChatMessage msg = ProjectChatMessage.builder()
                .project(project).sender(sender).content(content).build();
        return ProjectChatMessageResponse.from(projectChatMessageRepository.save(msg));
    }

    private String getExtension(String filename) {
        if (filename == null || !filename.contains(".")) return ".jpg";
        return filename.substring(filename.lastIndexOf('.'));
    }

    public void deleteProject(Long projectId, Long userId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        if (!project.getAuthor().getId().equals(userId)) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
        projectRepository.delete(project);
    }
}
