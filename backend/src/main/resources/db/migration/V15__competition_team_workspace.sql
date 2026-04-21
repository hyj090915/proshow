-- recruit_id nullable로 변경 (대회팀 기반 워크스페이스는 recruit_id 없음)
ALTER TABLE team_workspaces MODIFY recruit_id BIGINT NULL;

-- competition_team_id 컬럼 추가
ALTER TABLE team_workspaces
    ADD COLUMN competition_team_id BIGINT NULL,
    ADD CONSTRAINT fk_workspace_comp_team FOREIGN KEY (competition_team_id) REFERENCES competition_teams(id) ON DELETE CASCADE,
    ADD UNIQUE KEY uq_competition_team_workspace (competition_team_id);
