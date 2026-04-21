package com.proshow.domain.competition.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "competition_team_tech_stacks")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor @Builder
public class CompetitionTeamTechStack {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "team_id", nullable = false)
    private CompetitionTeam team;

    @Column(nullable = false, length = 50)
    private String name;
}
