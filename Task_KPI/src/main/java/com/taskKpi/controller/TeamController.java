package com.taskKpi.controller;

import com.taskKpi.dto.request.TeamCreationRequest;
import com.taskKpi.dto.response.ApiResponse;
import com.taskKpi.dto.response.PageResponse;
import com.taskKpi.dto.response.TeamResponse;
import com.taskKpi.dto.response.UserResponse;
import com.taskKpi.service.TeamService;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/teams")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class TeamController {
    TeamService teamService;

    @PostMapping
    public ApiResponse<TeamResponse> createTeam(@Valid @RequestBody TeamCreationRequest request) {
        return ApiResponse.<TeamResponse>builder()
                .result(teamService.createTeam(request))
                .build();
    }

    @PostMapping("/{teamId}/members")
    public ApiResponse<String> addTeamMember(
            @PathVariable String teamId,
            @RequestParam("memberId") String memberId) {
        teamService.addTeamMember(teamId, memberId);
        return ApiResponse.<String>builder()
                .result("added team member successfully!!")
                .build();
    }

    @GetMapping
    public ApiResponse<PageResponse<TeamResponse>> getAllTeams(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ApiResponse.<PageResponse<TeamResponse>>builder()
                .result(teamService.getAllTeams(page, size))
                .build();
    }

    @GetMapping("/my-team")
    public ApiResponse<TeamResponse> getMyTeam() {
        return ApiResponse.<TeamResponse>builder()
                .result(teamService.getMyTeam())
                .build();
    }

    @DeleteMapping("/{teamId}/members")
    public ApiResponse<String> removeTeamMember(
            @PathVariable String teamId,
            @RequestParam("userId") String userId) {
        teamService.removeTeamMember(teamId, userId);
        return ApiResponse.<String>builder()
                .result("removed member successfully!!")
                .build();
    }

    @GetMapping("/staff_no_team")
    public ApiResponse<List<UserResponse>> getListStaffNoInTeam(){
        return ApiResponse.<List<UserResponse>>builder()
                .result(teamService.getStaffNoInTeam())
                .build();
    }

    @GetMapping("/{teamId}")
    public ApiResponse<TeamResponse> getTeamById(@PathVariable String teamId) {
        return ApiResponse.<TeamResponse>builder()
                .result(teamService.getTeamById(teamId))
                .build();
    }
}
