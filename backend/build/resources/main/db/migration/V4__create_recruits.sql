CREATE TABLE recruits (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    author_id    BIGINT NOT NULL,
    title        VARCHAR(100) NOT NULL,
    description  TEXT NOT NULL,
    idea_summary VARCHAR(200),
    headcount    INT NOT NULL,
    status       ENUM('OPEN','CLOSED') NOT NULL DEFAULT 'OPEN',
    created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE recruit_wanted_parts (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    recruit_id BIGINT NOT NULL,
    part       VARCHAR(50) NOT NULL,
    FOREIGN KEY (recruit_id) REFERENCES recruits(id) ON DELETE CASCADE
);

CREATE TABLE recruit_tech_stacks (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    recruit_id BIGINT NOT NULL,
    name       VARCHAR(50) NOT NULL,
    FOREIGN KEY (recruit_id) REFERENCES recruits(id) ON DELETE CASCADE
);
