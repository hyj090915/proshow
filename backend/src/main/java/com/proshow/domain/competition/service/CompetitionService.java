package com.proshow.domain.competition.service;

import com.cloudinary.Cloudinary;
import com.proshow.domain.competition.dto.*;
import com.proshow.domain.competition.entity.*;
import com.proshow.domain.competition.repository.*;
import com.proshow.domain.user.entity.User;
import com.proshow.domain.user.repository.UserRepository;
import com.proshow.global.exception.CustomException;
import com.proshow.global.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class CompetitionService {

    private final CompetitionRepository competitionRepository;
    private final CompetitionTeamRepository competitionTeamRepository;
    private final CompetitionTeamMemberRepository competitionTeamMemberRepository;
    private final CompetitionTeamRequestRepository competitionTeamRequestRepository;
    private final UserRepository userRepository;
    private final Cloudinary cloudinary;

    @Value("${cloudinary.cloud-name}")
    private String cloudinaryCloudName;

    @Value("${app.upload-dir:uploads}")
    private String uploadDir;

    // ─── 대회 공지 CRUD ───────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public Page<CompetitionResponse> getCompetitions(int page, int size, String status, String type) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());

        if (status != null && !status.isBlank() && type != null && !type.isBlank()) {
            return competitionRepository.findByStatusAndType(
                    Competition.CompetitionStatus.valueOf(status),
                    Competition.CompetitionType.valueOf(type),
                    pageable).map(CompetitionResponse::from);
        } else if (status != null && !status.isBlank()) {
            return competitionRepository.findByStatus(
                    Competition.CompetitionStatus.valueOf(status), pageable).map(CompetitionResponse::from);
        } else if (type != null && !type.isBlank()) {
            return competitionRepository.findByType(
                    Competition.CompetitionType.valueOf(type), pageable).map(CompetitionResponse::from);
        }
        return competitionRepository.findAll(pageable).map(CompetitionResponse::from);
    }

    @Transactional(readOnly = true)
    public CompetitionResponse getCompetition(Long id) {
        return CompetitionResponse.from(findCompetition(id));
    }

    public CompetitionResponse createCompetition(CompetitionCreateRequest req, Long userId) {
        User creator = findUser(userId);
        Competition competition = Competition.builder()
                .title(req.getTitle())
                .description(req.getDescription())
                .type(Competition.CompetitionType.valueOf(req.getType()))
                .organizer(req.getOrganizer())
                .applyUrl(req.getApplyUrl())
                .prize(req.getPrize())
                .registrationDeadline(req.getRegistrationDeadline())
                .competitionStartDate(req.getCompetitionStartDate())
                .competitionEndDate(req.getCompetitionEndDate())
                .maxTeamSize(req.getMaxTeamSize() > 0 ? req.getMaxTeamSize() : 5)
                .minTeamSize(req.getMinTeamSize() > 0 ? req.getMinTeamSize() : 1)
                .status(Competition.CompetitionStatus.valueOf(req.getStatus()))
                .createdBy(creator)
                .build();
        return CompetitionResponse.from(competitionRepository.save(competition));
    }

    public CompetitionResponse updateCompetition(Long id, CompetitionCreateRequest req) {
        Competition competition = findCompetition(id);
        if (req.getTitle() != null) competition.setTitle(req.getTitle());
        if (req.getDescription() != null) competition.setDescription(req.getDescription());
        if (req.getType() != null) competition.setType(Competition.CompetitionType.valueOf(req.getType()));
        if (req.getOrganizer() != null) competition.setOrganizer(req.getOrganizer());
        if (req.getApplyUrl() != null) competition.setApplyUrl(req.getApplyUrl());
        if (req.getPrize() != null) competition.setPrize(req.getPrize());
        if (req.getRegistrationDeadline() != null) competition.setRegistrationDeadline(req.getRegistrationDeadline());
        if (req.getCompetitionStartDate() != null) competition.setCompetitionStartDate(req.getCompetitionStartDate());
        if (req.getCompetitionEndDate() != null) competition.setCompetitionEndDate(req.getCompetitionEndDate());
        if (req.getMaxTeamSize() > 0) competition.setMaxTeamSize(req.getMaxTeamSize());
        if (req.getMinTeamSize() > 0) competition.setMinTeamSize(req.getMinTeamSize());
        if (req.getStatus() != null) competition.setStatus(Competition.CompetitionStatus.valueOf(req.getStatus()));
        return CompetitionResponse.from(competition);
    }

    public void deleteCompetition(Long id) {
        competitionRepository.delete(findCompetition(id));
    }

    public String uploadPoster(Long competitionId, MultipartFile file) {
        Competition competition = findCompetition(competitionId);
        try {
            String url;
            if ("dummy".equals(cloudinaryCloudName)) {
                String ext = getExtension(file.getOriginalFilename());
                String filename = "competition_" + competitionId + "_" + UUID.randomUUID().toString().substring(0, 8) + ext;
                Path dir = Paths.get(uploadDir);
                Files.createDirectories(dir);
                Files.write(dir.resolve(filename), file.getBytes());
                url = "/uploads/" + filename;
            } else {
                @SuppressWarnings("unchecked")
                Map<String, Object> result = cloudinary.uploader().upload(file.getBytes(),
                        Map.of("folder", "proshow/competitions", "public_id", "competition_" + competitionId));
                url = (String) result.get("secure_url");
            }
            competition.setImageUrl(url);
            return url;
        } catch (IOException e) {
            throw new CustomException(ErrorCode.IMAGE_UPLOAD_FAILED);
        }
    }

    private String getExtension(String filename) {
        if (filename == null || !filename.contains(".")) return ".jpg";
        return filename.substring(filename.lastIndexOf('.'));
    }

    // ─── 대회 팀 빌딩 ────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<CompetitionTeamResponse> getAllTeams() {
        return competitionTeamRepository.findAllByOrderByCreatedAtDesc()
                .stream().map(CompetitionTeamResponse::from).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<CompetitionTeamResponse> getTeams(Long competitionId) {
        findCompetition(competitionId); // 대회 존재 확인
        return competitionTeamRepository.findByCompetitionIdOrderByCreatedAtDesc(competitionId)
                .stream().map(CompetitionTeamResponse::from).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public CompetitionTeamResponse getTeam(Long teamId) {
        return CompetitionTeamResponse.from(findTeam(teamId));
    }

    public CompetitionTeamResponse createTeam(Long competitionId, CompetitionTeamCreateRequest req, Long userId) {
        Competition competition = findCompetition(competitionId);
        if (competition.getStatus() == Competition.CompetitionStatus.CLOSED) {
            throw new CustomException(ErrorCode.COMPETITION_CLOSED);
        }
        // 같은 대회에 이미 팀이 있는지 확인
        if (competitionTeamRepository.existsByCompetitionIdAndMembersUserId(competitionId, userId)) {
            throw new CustomException(ErrorCode.ALREADY_IN_TEAM);
        }

        User leader = findUser(userId);
        CompetitionTeam team = CompetitionTeam.builder()
                .competition(competition)
                .leader(leader)
                .name(req.getName())
                .description(req.getDescription())
                .headcount(req.getHeadcount())
                .build();

        if (req.getWantedParts() != null) {
            req.getWantedParts().forEach(part ->
                    team.getWantedParts().add(CompetitionTeamWantedPart.builder().team(team).part(part).build()));
        }
        if (req.getTechStacks() != null) {
            req.getTechStacks().forEach(name ->
                    team.getTechStacks().add(CompetitionTeamTechStack.builder().team(team).name(name).build()));
        }

        // 팀장 자동 등록
        team.getMembers().add(CompetitionTeamMember.builder()
                .team(team).user(leader)
                .role(CompetitionTeamMember.MemberRole.LEADER)
                .part(req.getLeaderPart())
                .build());

        return CompetitionTeamResponse.from(competitionTeamRepository.save(team));
    }

    public void closeTeam(Long teamId, Long userId) {
        CompetitionTeam team = findTeam(teamId);
        if (!team.getLeader().getId().equals(userId)) throw new CustomException(ErrorCode.FORBIDDEN);
        team.setStatus(CompetitionTeam.TeamStatus.CLOSED);
    }

    public void deleteTeam(Long teamId, Long userId) {
        CompetitionTeam team = findTeam(teamId);
        if (!team.getLeader().getId().equals(userId)) throw new CustomException(ErrorCode.FORBIDDEN);
        competitionTeamRepository.delete(team);
    }

    // ─── 팀 참여 요청 ────────────────────────────────────────────────────

    public void sendJoinRequest(Long teamId, Long senderId, CompetitionTeamRequestCreateRequest req) {
        CompetitionTeam team = findTeam(teamId);

        if (team.getStatus() != CompetitionTeam.TeamStatus.RECRUITING) {
            throw new CustomException(ErrorCode.COMPETITION_TEAM_NOT_RECRUITING);
        }
        if (competitionTeamMemberRepository.existsByTeamIdAndUserId(teamId, senderId)) {
            throw new CustomException(ErrorCode.ALREADY_IN_TEAM);
        }

        Long receiverId = team.getLeader().getId();
        if (senderId.equals(receiverId)) {
            throw new CustomException(ErrorCode.SELF_REQUEST_NOT_ALLOWED);
        }
        if (competitionTeamRequestRepository.existsByTeamIdAndSenderIdAndStatus(
                teamId, senderId, CompetitionTeamRequest.RequestStatus.PENDING)) {
            throw new CustomException(ErrorCode.DUPLICATE_REQUEST);
        }

        User sender = findUser(senderId);
        User receiver = findUser(receiverId);

        competitionTeamRequestRepository.save(CompetitionTeamRequest.builder()
                .team(team)
                .sender(sender)
                .receiver(receiver)
                .message(req.getMessage())
                .part(req.getPart())
                .status(CompetitionTeamRequest.RequestStatus.PENDING)
                .build());
    }

    @Transactional(readOnly = true)
    public List<CompetitionTeamRequestResponse> getReceivedRequests(Long userId) {
        return competitionTeamRequestRepository.findByReceiverIdOrderByCreatedAtDesc(userId)
                .stream().map(CompetitionTeamRequestResponse::from).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<CompetitionTeamRequestResponse> getSentRequests(Long userId) {
        return competitionTeamRequestRepository.findBySenderIdOrderByCreatedAtDesc(userId)
                .stream().map(CompetitionTeamRequestResponse::from).collect(Collectors.toList());
    }

    public void acceptRequest(Long requestId, Long userId) {
        CompetitionTeamRequest request = findRequest(requestId);
        if (!request.getReceiver().getId().equals(userId)) throw new CustomException(ErrorCode.FORBIDDEN);

        CompetitionTeam team = request.getTeam();
        if (team.getMembers().size() >= team.getHeadcount()) {
            throw new CustomException(ErrorCode.TEAM_FULL);
        }

        request.setStatus(CompetitionTeamRequest.RequestStatus.ACCEPTED);
        team.getMembers().add(CompetitionTeamMember.builder()
                .team(team)
                .user(request.getSender())
                .role(CompetitionTeamMember.MemberRole.MEMBER)
                .part(request.getPart() != null ? request.getPart() : "미정")
                .build());

        if (team.getMembers().size() >= team.getHeadcount()) {
            team.setStatus(CompetitionTeam.TeamStatus.FULL);
        }
    }

    public void rejectRequest(Long requestId, Long userId) {
        CompetitionTeamRequest request = findRequest(requestId);
        if (!request.getReceiver().getId().equals(userId)) throw new CustomException(ErrorCode.FORBIDDEN);
        request.setStatus(CompetitionTeamRequest.RequestStatus.REJECTED);
    }

    // ─── 헬퍼 ────────────────────────────────────────────────────────────

    private Competition findCompetition(Long id) {
        return competitionRepository.findById(id)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
    }

    private CompetitionTeam findTeam(Long id) {
        return competitionTeamRepository.findById(id)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
    }

    private CompetitionTeamRequest findRequest(Long id) {
        return competitionTeamRequestRepository.findById(id)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
    }

    private User findUser(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
    }
}
