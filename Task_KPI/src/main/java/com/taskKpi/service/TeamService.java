package com.taskKpi.service;

import com.taskKpi.dto.request.TeamCreationRequest;
import com.taskKpi.dto.request.TeamUpdateRequest;
import com.taskKpi.dto.response.PageResponse;
import com.taskKpi.dto.response.TeamResponse;
import com.taskKpi.dto.response.UserResponse;

import java.util.List;

public interface TeamService {
    TeamResponse createTeam(TeamCreationRequest request);

    void addTeamMember(String teamId, String memberId);

    TeamResponse updateTeam(String teamId, TeamUpdateRequest request);

    void removeTeamMember(String teamId, String userId);

    PageResponse<TeamResponse> getAllTeams(int page, int size);

    TeamResponse getTeamById(String teamId);

    TeamResponse getMyTeam();

    List<UserResponse> getStaffNoInTeam();

//    List<User> getAllTeamMembers(String teamId);
}
