package com.taskKpi.service;

import com.taskKpi.dto.request.TaskCreationRequest;
import com.taskKpi.dto.request.TaskSearchRequest;
import com.taskKpi.dto.request.TaskUpdateRequest;
import com.taskKpi.dto.response.PageResponse;
import com.taskKpi.dto.response.TaskHistoryResponse;
import com.taskKpi.dto.response.TaskReportResponse;
import com.taskKpi.dto.response.TaskResponse;
import com.taskKpi.enums.TaskStatus;

import java.util.List;

public interface TaskService {
    TaskResponse createTask(TaskCreationRequest request);

    TaskResponse updateTaskStatus(String taskId, TaskStatus newStatus);

    PageResponse<TaskResponse> getMyTasks(int page, int size);

    PageResponse<TaskResponse> getTeamTasks(int page, int size);

    TaskReportResponse getTaskReport(String monthYear);

    PageResponse<TaskResponse> searchMyTasks(TaskSearchRequest request, int page, int size);

    PageResponse<TaskResponse> searchTeamTasks(TaskSearchRequest request, int page, int size);

    List<TaskHistoryResponse> getTaskHistory(String taskId);

    TaskResponse updateTask(String taskId, TaskUpdateRequest request);
}
