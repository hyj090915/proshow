package com.proshow.domain.recruit.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "recruit_wanted_parts")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor @Builder
public class RecruitWantedPart {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "recruit_id", nullable = false)
    private Recruit recruit;

    @Column(nullable = false, length = 50)
    private String part;
}
