package com.taskKpi.service.impl;

import com.taskKpi.dto.request.TeamCreationRequest;
import com.taskKpi.dto.request.TeamUpdateRequest;
import com.taskKpi.dto.response.PageResponse;
import com.taskKpi.dto.response.TeamResponse;
import com.taskKpi.dto.response.UserResponse;
import com.taskKpi.entity.Team;
import com.taskKpi.entity.User;
import com.taskKpi.enums.Role;
import com.taskKpi.exception.AppException;
import com.taskKpi.exception.ErrorCode;
import com.taskKpi.mapper.TeamMapper;
import com.taskKpi.mapper.UserMapper;
import com.taskKpi.repository.TeamRepository;
import com.taskKpi.repository.UserRepository;
import com.taskKpi.service.TeamService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service("teamService")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@Slf4j
public class TeamServiceImpl implements TeamService {
    TeamRepository teamRepository;
    UserRepository userRepository;
    TeamMapper teamMapper;
    private final UserMapper userMapper;

    @PreAuthorize("hasRole('ADMIN') or hasRole('MANAGER')")
    public TeamResponse createTeam(TeamCreationRequest request) {
        String currentUserEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        User currentUser = userRepository.findByEmail(currentUserEmail)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        User manager;

        if (currentUser.getRole() == Role.ADMIN) {
            manager = userRepository.findById(request.getManagerId())
                    .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

            if (manager.getRole() != Role.MANAGER) {
                throw new AppException(ErrorCode.INVALID_ROLE);
            }
        } else if (currentUser.getRole() == Role.MANAGER) {
            manager = currentUser;
        } else {
            throw new AppException(ErrorCode.INVALID_ROLE);
        }

        if (teamRepository.existsByManagerId(manager.getId())) {
            throw new AppException(ErrorCode.MANAGER_ALREADY_HAS_TEAM);
        }

        Team team = teamMapper.toEntity(request);
        team.setManager(manager);
        team.setCreatedBy(currentUser);

        return mapTeamToResponse(teamRepository.save(team));
    }

    @PreAuthorize("hasRole('ADMIN') or (hasRole('MANAGER') and @teamService.isTeamManager(authentication.name, #teamId))")
    public void addTeamMember(String teamId, String memberId) {
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new AppException(ErrorCode.TEAM_NOT_EXISTED));

        User staff = userRepository.findById(memberId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        if (staff.getRole() != Role.STAFF) {
            throw new AppException(ErrorCode.INVALID_ROLE_APPLY_TEAM);
        }

        if (staff.getTeam() != null) {
            throw new AppException(ErrorCode.STAFF_ALREADY_IN_TEAM);
        }

        staff.setTeam(team);
        userRepository.save(staff);
    }

    @PreAuthorize("hasRole('ADMIN') or (hasRole('MANAGER') and @teamService.isTeamManager(authentication.name, #teamId))")
    public TeamResponse updateTeam(String teamId, TeamUpdateRequest request) {
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new AppException(ErrorCode.TEAM_NOT_EXISTED));

        teamMapper.updateTeam(team, request);

        return mapTeamToResponse(team);
    }

    @PreAuthorize("hasRole('ADMIN') or (hasRole('MANAGER') and @teamService.isTeamManager(authentication.name, #teamId))")
    public void removeTeamMember(String teamId, String memberId) {
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new AppException(ErrorCode.TEAM_NOT_EXISTED));

        User staff = userRepository.findById(memberId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        if (!staff.getTeam().getId().equals(teamId)) {
            throw new AppException(ErrorCode.STAFF_NOT_IN_MANAGER_TEAM);
        }

        staff.setTeam(null);
    }

    @PreAuthorize("hasRole('ADMIN')")
    public PageResponse<TeamResponse> getAllTeams(int page, int size) {
        Pageable pageable = PageRequest.of(page - 1, size, Sort.by("createdAt").descending());
        Page<Team> pageData = teamRepository.findAllActive(pageable);

        return PageResponse.<TeamResponse>builder()
                .pageSize(pageData.getSize())
                .totalPages(pageData.getTotalPages())
                .totalElements(pageData.getTotalElements())
                .data(pageData.getContent().stream()
                        .map(this::mapTeamToResponse)
                        .toList())
                .build();
    }

    @PreAuthorize("hasRole('ADMIN')")
    public TeamResponse getTeamById(String teamId) {
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new AppException(ErrorCode.TEAM_NOT_EXISTED));
        return mapTeamToResponse(team);
    }

    @PreAuthorize("hasRole('ADMIN') or (hasRole('MANAGER'))")
    public List<UserResponse> getStaffNoInTeam() {
        List<User> users = userRepository.getStaffTeamIsNull();
        return users.stream()
                .map(userMapper::toResponse)
                .toList();
    }

    public TeamResponse getMyTeam() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        Team team = null;
        if (user.getRole() == Role.MANAGER) {
            team = teamRepository.findByManagerId(user.getId()).orElse(null);
        } else if (user.getRole() == Role.STAFF) {
            team = user.getTeam();
        }

        if (team == null) {
            throw new AppException(ErrorCode.STAFF_NOT_IN_TEAM);
        }

        return mapTeamToResponse(team);
    }

    public boolean isTeamManager(String email, String teamId) {
        User user = userRepository.findByEmail(email)
                .orElse(null);
        if (user == null) return false;

        Team team = teamRepository.findById(teamId).orElse(null);
        return team != null && team.getManager().getId().equals(user.getId());
    }

    private TeamResponse mapTeamToResponse(Team team) {
        TeamResponse response = teamMapper.toResponse(team);
        if (response.getTotalMembers() == null) {
            Integer memberCount = teamRepository.countMembersByTeamId(team.getId());
            response.setTotalMembers(memberCount);
        }
        return response;
    }
}
