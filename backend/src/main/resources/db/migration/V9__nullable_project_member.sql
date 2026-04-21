ALTER TABLE project_members MODIFY COLUMN user_id BIGINT NULL;
ALTER TABLE project_members ADD COLUMN display_name VARCHAR(50) NULL;
