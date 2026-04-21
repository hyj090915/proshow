package com.proshow.domain.project.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.util.List;

@Getter
@Setter
public class ProjectCreateRequest {
    @NotBlank
    private String title;
    @NotBlank
    private String description;
    private String deployUrl;
    private String githubUrl;
    private String videoUrl;
    @NotBlank
    private String type;
    private LocalDate startDate;
    private LocalDate endDate;
    private List<String> techStacks;
    private List<MemberInput> members;

    @Getter @Setter
    public static class MemberInput {
        private Long userId;        // 등록 유저 (null이면 비등록 팀원)
        private String displayName; // 비등록 팀원 이름
        private String part;
    }
}
