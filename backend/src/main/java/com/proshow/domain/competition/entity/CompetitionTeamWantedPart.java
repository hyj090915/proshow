package com.proshow.domain.competition.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "competition_team_wanted_parts")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor @Builder
public class CompetitionTeamWantedPart {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "team_id", nullable = false)
    private CompetitionTeam team;

    @Column(nullable = false, length = 50)
    private String part;
}
