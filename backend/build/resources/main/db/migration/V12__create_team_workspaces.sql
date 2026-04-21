CREATE TABLE team_workspaces (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    recruit_id  BIGINT NOT NULL,
    title       VARCHAR(100) NOT NULL,
    description TEXT,
    status      ENUM('ACTIVE','PUBLISHED') NOT NULL DEFAULT 'ACTIVE',
    created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_recruit_workspace (recruit_id),
    FOREIGN KEY (recruit_id) REFERENCES recruits(id) ON DELETE CASCADE
);

CREATE TABLE team_workspace_members (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    workspace_id BIGINT NOT NULL,
    user_id      BIGINT NOT NULL,
    role         ENUM('LEADER','MEMBER') NOT NULL DEFAULT 'MEMBER',
    UNIQUE KEY uq_workspace_user (workspace_id, user_id),
    FOREIGN KEY (workspace_id) REFERENCES team_workspaces(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id)      REFERENCES users(id)           ON DELETE CASCADE
);

CREATE TABLE team_chat_messages (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    workspace_id BIGINT NOT NULL,
    sender_id    BIGINT NOT NULL,
    content      TEXT NOT NULL,
    created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (workspace_id) REFERENCES team_workspaces(id) ON DELETE CASCADE,
    FOREIGN KEY (sender_id)    REFERENCES users(id)           ON DELETE CASCADE
);

CREATE TABLE team_tasks (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    workspace_id BIGINT NOT NULL,
    title        VARCHAR(200) NOT NULL,
    description  TEXT,
    assignee_id  BIGINT,
    status       ENUM('TODO','IN_PROGRESS','DONE') NOT NULL DEFAULT 'TODO',
    created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (workspace_id) REFERENCES team_workspaces(id) ON DELETE CASCADE,
    FOREIGN KEY (assignee_id)  REFERENCES users(id)           ON DELETE SET NULL
);

CREATE TABLE team_planning_docs (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    workspace_id BIGINT NOT NULL,
    title        VARCHAR(200) NOT NULL,
    content      LONGTEXT,
    author_id    BIGINT NOT NULL,
    updated_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (workspace_id) REFERENCES team_workspaces(id) ON DELETE CASCADE,
    FOREIGN KEY (author_id)    REFERENCES users(id)           ON DELETE CASCADE
);
