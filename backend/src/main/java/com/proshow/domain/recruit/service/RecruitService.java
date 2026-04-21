package com.proshow.domain.recruit.service;

import com.proshow.domain.recruit.dto.*;
import com.proshow.domain.recruit.entity.*;
import com.proshow.domain.recruit.repository.*;
import com.proshow.domain.user.entity.User;
import com.proshow.domain.user.repository.UserRepository;
import com.proshow.global.exception.CustomException;
import com.proshow.global.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class RecruitService {

    private final RecruitRepository recruitRepository;
    private final RecruitRequestRepository recruitRequestRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public Page<RecruitResponse> getRecruits(int page, int size, String status) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Recruit> recruits;
        if (status != null && !status.isBlank()) {
            recruits = recruitRepository.findByStatus(Recruit.RecruitStatus.valueOf(status), pageable);
        } else {
            recruits = recruitRepository.findAll(pageable);
        }
        return recruits.map(RecruitResponse::from);
    }

    @Transactional(readOnly = true)
    public RecruitResponse getRecruit(Long id) {
        Recruit recruit = recruitRepository.findById(id)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        return RecruitResponse.from(recruit);
    }

    public RecruitResponse createRecruit(RecruitCreateRequest req, Long authorId) {
        User author = userRepository.findById(authorId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));

        Recruit recruit = Recruit.builder()
                .author(author)
                .title(req.getTitle())
                .description(req.getDescription())
                .ideaSummary(req.getIdeaSummary())
                .headcount(req.getHeadcount())
                .build();

        if (req.getWantedParts() != null) {
            req.getWantedParts().forEach(part -> {
                RecruitWantedPart wp = RecruitWantedPart.builder().recruit(recruit).part(part).build();
                recruit.getWantedParts().add(wp);
            });
        }
        if (req.getTechStacks() != null) {
            req.getTechStacks().forEach(name -> {
                RecruitTechStack ts = RecruitTechStack.builder().recruit(recruit).name(name).build();
                recruit.getTechStacks().add(ts);
            });
        }

        return RecruitResponse.from(recruitRepository.save(recruit));
    }

    public void closeRecruit(Long recruitId, Long userId) {
        Recruit recruit = recruitRepository.findById(recruitId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        if (!recruit.getAuthor().getId().equals(userId)) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
        recruit.setStatus(Recruit.RecruitStatus.CLOSED);
    }

    public void deleteRecruit(Long recruitId, Long userId) {
        Recruit recruit = recruitRepository.findById(recruitId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        if (!recruit.getAuthor().getId().equals(userId)) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
        recruitRepository.delete(recruit);
    }

    public void sendRequest(Long recruitId, Long senderId, RecruitRequestCreateRequest req) {
        Recruit recruit = recruitRepository.findById(recruitId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));

        Long receiverId = req.getReceiverId();

        if (senderId.equals(receiverId)) {
            throw new CustomException(ErrorCode.SELF_REQUEST_NOT_ALLOWED);
        }

        boolean senderIsLeader = recruitRepository.existsByAuthorIdAndStatus(senderId, Recruit.RecruitStatus.OPEN);
        boolean receiverIsLeader = recruitRepository.existsByAuthorIdAndStatus(receiverId, Recruit.RecruitStatus.OPEN);
        if (senderIsLeader && receiverIsLeader) {
            throw new CustomException(ErrorCode.TEAM_LEADER_REQUEST_NOT_ALLOWED);
        }

        boolean alreadyExists = recruitRequestRepository
                .existsBySenderIdAndReceiverIdAndStatus(senderId, receiverId, RecruitRequest.RequestStatus.PENDING);
        if (alreadyExists) {
            throw new CustomException(ErrorCode.DUPLICATE_REQUEST);
        }

        User sender = userRepository.findById(senderId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        User receiver = userRepository.findById(receiverId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));

        RecruitRequest request = RecruitRequest.builder()
                .recruit(recruit)
                .sender(sender)
                .receiver(receiver)
                .message(req.getMessage())
                .status(RecruitRequest.RequestStatus.PENDING)
                .build();
        recruitRequestRepository.save(request);
    }

    @Transactional(readOnly = true)
    public List<RecruitRequestResponse> getReceivedRequests(Long userId) {
        return recruitRequestRepository.findByReceiverIdOrderByCreatedAtDesc(userId)
                .stream().map(RecruitRequestResponse::from).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<RecruitRequestResponse> getSentRequests(Long userId) {
        return recruitRequestRepository.findBySenderIdOrderByCreatedAtDesc(userId)
                .stream().map(RecruitRequestResponse::from).collect(Collectors.toList());
    }

    public void acceptRequest(Long requestId, Long userId) {
        RecruitRequest request = recruitRequestRepository.findById(requestId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        if (!request.getReceiver().getId().equals(userId)) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
        request.setStatus(RecruitRequest.RequestStatus.ACCEPTED);
    }

    public void rejectRequest(Long requestId, Long userId) {
        RecruitRequest request = recruitRequestRepository.findById(requestId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
        if (!request.getReceiver().getId().equals(userId)) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
        request.setStatus(RecruitRequest.RequestStatus.REJECTED);
    }
}
