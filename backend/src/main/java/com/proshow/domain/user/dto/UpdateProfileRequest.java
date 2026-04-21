package com.proshow.domain.user.dto;

import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class UpdateProfileRequest {
    private String nickname;
    private String bio;
    private List<String> techStacks;
    private Integer grade;
    private Integer classNum;
}
