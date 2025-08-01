package com.taskKpi.controller;

import com.taskKpi.dto.request.TaskCreationRequest;
import com.taskKpi.dto.request.TaskSearchRequest;
import com.taskKpi.dto.request.TaskUpdateRequest;
import com.taskKpi.dto.response.*;
import com.taskKpi.enums.TaskPriority;
import com.taskKpi.enums.TaskStatus;
import com.taskKpi.service.TaskService;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/tasks")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class TaskController {
    TaskService taskService;

    @PostMapping
    public ApiResponse<TaskResponse> createTask(@Valid @RequestBody TaskCreationRequest request) {
        return ApiResponse.<TaskResponse>builder()
                .result(taskService.createTask(request))
                .build();
    }

    @PutMapping("/{taskId}/status")
    public ApiResponse<TaskResponse> updateTaskStatus(
            @PathVariable String taskId,
            @RequestBody Map<String, String> request) {
        TaskStatus status = TaskStatus.valueOf(request.get("status"));
        return ApiResponse.<TaskResponse>builder()
                .result(taskService.updateTaskStatus(taskId, status))
                .build();
    }

    @PutMapping("/{taskId}")
    public ApiResponse<TaskResponse> updateTask(
            @PathVariable String taskId,
            @Valid @RequestBody TaskUpdateRequest request) {
        return ApiResponse.<TaskResponse>builder()
                .result(taskService.updateTask(taskId, request))
                .build();
    }

    @GetMapping("/mine")
    public ApiResponse<PageResponse<TaskResponse>> getMyTasks(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ApiResponse.<PageResponse<TaskResponse>>builder()
                .result(taskService.getMyTasks(page, size))
                .build();
    }

    @GetMapping("/team")
    public ApiResponse<PageResponse<TaskResponse>> getTeamTasks(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ApiResponse.<PageResponse<TaskResponse>>builder()
                .result(taskService.getTeamTasks(page, size))
                .build();
    }

    @GetMapping("/report")
    public ApiResponse<TaskReportResponse> getTaskReport(
            @RequestParam(required = false) String month) {
        return ApiResponse.<TaskReportResponse>builder()
                .result(taskService.getTaskReport(month))
                .build();
    }

    @GetMapping("/search/mine")
    public ApiResponse<PageResponse<TaskResponse>> searchMyTasks(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) TaskStatus status,
            @RequestParam(required = false) TaskPriority priority,
            @RequestParam(required = false) String sortBy,
            @RequestParam(required = false) String sortDirection,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {

        TaskSearchRequest request = TaskSearchRequest.builder()
                .keyword(keyword)
                .status(status)
                .priority(priority)
                .sortBy(sortBy)
                .sortDirection(sortDirection)
                .build();

        return ApiResponse.<PageResponse<TaskResponse>>builder()
                .result(taskService.searchMyTasks(request, page, size))
                .build();
    }

    @GetMapping("/search/team")
    public ApiResponse<PageResponse<TaskResponse>> searchTeamTasks(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) TaskStatus status,
            @RequestParam(required = false) TaskPriority priority,
            @RequestParam(required = false) String assigneeId,
            @RequestParam(required = false) String sortBy,
            @RequestParam(required = false) String sortDirection,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {

        TaskSearchRequest request = TaskSearchRequest.builder()
                .keyword(keyword)
                .status(status)
                .priority(priority)
                .assigneeId(assigneeId)
                .sortBy(sortBy)
                .sortDirection(sortDirection)
                .build();

        return ApiResponse.<PageResponse<TaskResponse>>builder()
                .result(taskService.searchTeamTasks(request, page, size))
                .build();
    }

    @GetMapping("/{taskId}/history")
    public ApiResponse<List<TaskHistoryResponse>> getTaskHistory(@PathVariable String taskId){
        return ApiResponse.<List<TaskHistoryResponse>>builder()
                .result(taskService.getTaskHistory(taskId))
                .build();
    }

//    @GetMapping("/{taskId}")
//    public ApiResponse<TaskResponse> getTaskById(@PathVariable String taskId) {
//        return ApiResponse.<TaskResponse>builder()
//                .result(taskService.getTaskById(taskId))
//                .build();
//    }
//
//    @DeleteMapping("/{taskId}")
//    public ApiResponse<Void> deleteTask(@PathVariable String taskId) {
//        taskService.deleteTask(taskId);
//        return ApiResponse.<Void>builder().build();
//    }
}
