CREATE TABLE competitions (
    id                      BIGINT AUTO_INCREMENT PRIMARY KEY,
    title                   VARCHAR(200) NOT NULL,
    description             TEXT NOT NULL,
    type                    ENUM('INTERNAL','EXTERNAL') NOT NULL,
    organizer               VARCHAR(100),
    apply_url               VARCHAR(500),
    prize                   VARCHAR(200),
    registration_deadline   DATETIME,
    competition_start_date  DATE,
    competition_end_date    DATE,
    max_team_size           INT NOT NULL DEFAULT 5,
    min_team_size           INT NOT NULL DEFAULT 1,
    status                  ENUM('UPCOMING','OPEN','CLOSED') NOT NULL DEFAULT 'OPEN',
    image_url               VARCHAR(500),
    created_by              BIGINT NOT NULL,
    created_at              DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at              DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE competition_teams (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    competition_id  BIGINT NOT NULL,
    leader_id       BIGINT NOT NULL,
    name            VARCHAR(100) NOT NULL,
    description     TEXT,
    headcount       INT NOT NULL DEFAULT 4,
    status          ENUM('RECRUITING','FULL','CLOSED') NOT NULL DEFAULT 'RECRUITING',
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (competition_id) REFERENCES competitions(id) ON DELETE CASCADE,
    FOREIGN KEY (leader_id)      REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE competition_team_wanted_parts (
    id      BIGINT AUTO_INCREMENT PRIMARY KEY,
    team_id BIGINT NOT NULL,
    part    VARCHAR(50) NOT NULL,
    FOREIGN KEY (team_id) REFERENCES competition_teams(id) ON DELETE CASCADE
);

CREATE TABLE competition_team_tech_stacks (
    id      BIGINT AUTO_INCREMENT PRIMARY KEY,
    team_id BIGINT NOT NULL,
    name    VARCHAR(50) NOT NULL,
    FOREIGN KEY (team_id) REFERENCES competition_teams(id) ON DELETE CASCADE
);

CREATE TABLE competition_team_members (
    id        BIGINT AUTO_INCREMENT PRIMARY KEY,
    team_id   BIGINT NOT NULL,
    user_id   BIGINT NOT NULL,
    role      ENUM('LEADER','MEMBER') NOT NULL,
    part      VARCHAR(50) NOT NULL,
    joined_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_team_user (team_id, user_id),
    FOREIGN KEY (team_id) REFERENCES competition_teams(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE competition_team_requests (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    team_id     BIGINT NOT NULL,
    sender_id   BIGINT NOT NULL,
    receiver_id BIGINT NOT NULL,
    message     TEXT,
    part        VARCHAR(50),
    status      ENUM('PENDING','ACCEPTED','REJECTED') NOT NULL DEFAULT 'PENDING',
    created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (team_id)     REFERENCES competition_teams(id) ON DELETE CASCADE,
    FOREIGN KEY (sender_id)   REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE
);
