package com.proshow.domain.competition.entity;

import com.proshow.domain.user.entity.User;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "competitions")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor @Builder
public class Competition {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CompetitionType type;

    private String organizer;
    private String applyUrl;
    private String prize;

    private LocalDateTime registrationDeadline;
    private LocalDate competitionStartDate;
    private LocalDate competitionEndDate;

    @Builder.Default
    @Column(nullable = false)
    private int maxTeamSize = 5;

    @Builder.Default
    @Column(nullable = false)
    private int minTeamSize = 1;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CompetitionStatus status = CompetitionStatus.OPEN;

    private String imageUrl;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by", nullable = false)
    private User createdBy;

    @Builder.Default
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();

    @Builder.Default
    @OneToMany(mappedBy = "competition", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<CompetitionTeam> teams = new ArrayList<>();

    @PreUpdate
    public void preUpdate() { this.updatedAt = LocalDateTime.now(); }

    public enum CompetitionType { INTERNAL, EXTERNAL }
    public enum CompetitionStatus { UPCOMING, OPEN, CLOSED }
}
