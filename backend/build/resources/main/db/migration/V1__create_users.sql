CREATE TABLE users (
    id                BIGINT AUTO_INCREMENT PRIMARY KEY,
    email             VARCHAR(100) NOT NULL UNIQUE,
    nickname          VARCHAR(30)  NOT NULL UNIQUE,
    password          VARCHAR(255) NOT NULL,
    bio               TEXT,
    profile_image_url VARCHAR(500),
    role              ENUM('USER','ADMIN') NOT NULL DEFAULT 'USER',
    is_verified       BOOLEAN NOT NULL DEFAULT FALSE,
    created_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_tech_stacks (
    id      BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    name    VARCHAR(50) NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
