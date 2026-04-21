package com.proshow.domain.workspace.entity;

import com.proshow.domain.competition.entity.CompetitionTeam;
import com.proshow.domain.recruit.entity.Recruit;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "team_workspaces")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor @Builder
public class TeamWorkspace {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "recruit_id", nullable = true)
    private Recruit recruit;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "competition_team_id", nullable = true)
    private CompetitionTeam competitionTeam;

    @Column(nullable = false, length = 100)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private WorkspaceStatus status = WorkspaceStatus.ACTIVE;

    @Builder.Default
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @OneToMany(mappedBy = "workspace", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<TeamWorkspaceMember> members = new ArrayList<>();

    public enum WorkspaceStatus { ACTIVE, PUBLISHED }
}
