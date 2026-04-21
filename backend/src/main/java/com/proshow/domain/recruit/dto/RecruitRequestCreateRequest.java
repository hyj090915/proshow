package com.proshow.domain.recruit.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RecruitRequestCreateRequest {
    private Long receiverId;
    private String message;
}
