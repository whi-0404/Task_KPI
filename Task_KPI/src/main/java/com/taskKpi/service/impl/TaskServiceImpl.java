package com.taskKpi.service.impl;

import com.taskKpi.dto.request.TaskCreationRequest;
import com.taskKpi.dto.request.TaskSearchRequest;
import com.taskKpi.dto.request.TaskUpdateRequest;
import com.taskKpi.dto.response.*;
import com.taskKpi.entity.Task;
import com.taskKpi.entity.TaskHistory;
import com.taskKpi.entity.Team;
import com.taskKpi.entity.User;
import com.taskKpi.enums.Role;
import com.taskKpi.enums.TaskPriority;
import com.taskKpi.enums.TaskStatus;
import com.taskKpi.exception.AppException;
import com.taskKpi.exception.ErrorCode;
import com.taskKpi.mapper.TaskHistoryMapper;
import com.taskKpi.mapper.TaskMapper;
import com.taskKpi.repository.TaskHistoryRepository;
import com.taskKpi.repository.TaskRepository;
import com.taskKpi.repository.TeamRepository;
import com.taskKpi.repository.UserRepository;
import com.taskKpi.service.KpiService;
import com.taskKpi.service.TaskService;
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

import java.util.HashMap;
import java.util.stream.Collectors;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.chrono.ChronoLocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import static com.taskKpi.utils.ParseMonthYear.parseMonthYear;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@Slf4j
public class TaskServiceImpl implements TaskService {
    TaskRepository taskRepository;
    UserRepository userRepository;
    TeamRepository teamRepository;
    TaskHistoryRepository taskHistoryRepository;
    TaskMapper taskMapper;
    KpiService kpiService;
    TaskHistoryMapper taskHistoryMapper;

    @PreAuthorize("hasRole('MANAGER')")
    public TaskResponse createTask(TaskCreationRequest request) {
        String managerEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        User manager = userRepository.findByEmail(managerEmail)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        Team team = teamRepository.findByManagerId(manager.getId())
                .orElseThrow(() -> new AppException(ErrorCode.MANAGER_NO_TEAM));

        User assignee = userRepository.findById(request.getAssigneeId())
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        if (!assignee.getTeam().getId().equals(team.getId())) {
            throw new AppException(ErrorCode.STAFF_NOT_IN_MANAGER_TEAM);
        }

        Task task = taskMapper.toEntity(request);
        task.setAssignee(assignee);
        task.setCreator(manager);  // Set creator
        task.setTeam(team);
        task.setStatus(TaskStatus.TODO);

        Task savedTask = taskRepository.save(task);

        logTaskHistory(savedTask, manager, null, "TODO");

        return taskMapper.toResponse(savedTask);
    }

    public TaskResponse updateTaskStatus(String taskId, TaskStatus newStatus) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new AppException(ErrorCode.TASK_NOT_EXISTED));

        if (!task.getAssignee().getId().equals(user.getId()) &&
                !task.getCreator().getId().equals(user.getId()) &&
                    !user.getRole().equals(Role.ADMIN)) {
            throw new AppException(ErrorCode.ACCESS_DENIED);
        }

        TaskStatus oldStatus = task.getStatus();
        task.setStatus(newStatus);

        if (newStatus == TaskStatus.DONE && oldStatus != TaskStatus.DONE) {
            task.setCompletedAt(LocalDateTime.now());
        }

        Task updatedTask = taskRepository.save(task);

        logTaskHistory(updatedTask, user, oldStatus.name(), newStatus.name());

        if (newStatus == TaskStatus.DONE && oldStatus != TaskStatus.DONE) {
            kpiService.recalculateUserKpi(task.getAssignee().getId(),
                    LocalDateTime.now().getMonthValue(),
                    LocalDateTime.now().getYear());
        }

        return taskMapper.toResponse(updatedTask);
    }

    @PreAuthorize("hasRole('STAFF')")
    public PageResponse<TaskResponse> getMyTasks(int page, int size) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        Pageable pageable = PageRequest.of(page - 1, size, Sort.by("createdAt").descending());
        Page<Task> pageData = taskRepository.findByAssigneeId(user.getId(), pageable);

        return PageResponse.<TaskResponse>builder()
                .pageSize(pageData.getSize())
                .totalPages(pageData.getTotalPages())
                .totalElements(pageData.getTotalElements())
                .data(pageData.getContent().stream()
                        .map(taskMapper::toResponse)
                        .toList())
                .build();
    }

    @PreAuthorize("hasRole('MANAGER')")
    public PageResponse<TaskResponse> getTeamTasks(int page, int size) {
        String managerEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        User manager = userRepository.findByEmail(managerEmail)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        Team team = teamRepository.findByManagerId(manager.getId())
                .orElseThrow(() -> new AppException(ErrorCode.MANAGER_NO_TEAM));

        Pageable pageable = PageRequest.of(page - 1, size, Sort.by("createdAt").descending());
        Page<Task> pageData = taskRepository.findByTeamId(team.getId(), pageable);

        return PageResponse.<TaskResponse>builder()
                .pageSize(pageData.getSize())
                .totalPages(pageData.getTotalPages())
                .totalElements(pageData.getTotalElements())
                .data(pageData.getContent().stream()
                        .map(taskMapper::toResponse)
                        .toList())
                .build();
    }

    @PreAuthorize("hasRole('MANAGER')")
    public TaskReportResponse getTaskReport(String monthYear) {
        String managerEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        User manager = userRepository.findByEmail(managerEmail)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        Team team = teamRepository.findByManagerId(manager.getId())
                .orElseThrow(() -> new AppException(ErrorCode.MANAGER_NO_TEAM));

        LocalDateTime[] parsed = parseMonthYear(monthYear);
        Integer month = parsed[0].getMonthValue();
        Integer year = parsed[0].getYear();

        // Get task counts by status
        Integer todoTasks = taskRepository.countTasksByTeamAndStatusAndMonth(team.getId(), TaskStatus.TODO, month, year);
        Integer inProgressTasks = taskRepository.countTasksByTeamAndStatusAndMonth(team.getId(), TaskStatus.IN_PROGRESS, month, year);
        Integer doneTasks = taskRepository.countTasksByTeamAndStatusAndMonth(team.getId(), TaskStatus.DONE, month, year);
        int totalTasks = todoTasks + inProgressTasks + doneTasks;

        // Calculate percentages
        Double todoPercentage = totalTasks > 0 ? Math.round((todoTasks * 100.0 / totalTasks) * 100.0) / 100.0 : 0.0;
        Double inProgressPercentage = totalTasks > 0 ? Math.round((inProgressTasks * 100.0 / totalTasks) * 100.0) / 100.0 : 0.0;
        Double donePercentage = totalTasks > 0 ? Math.round((doneTasks * 100.0 / totalTasks) * 100.0) / 100.0 : 0.0;

        // Get task counts by priority
        Integer lowPriorityTasks = taskRepository.countTasksByTeamAndPriorityAndMonth(team.getId(), TaskPriority.LOW, month, year);
        Integer mediumPriorityTasks = taskRepository.countTasksByTeamAndPriorityAndMonth(team.getId(), TaskPriority.MEDIUM, month, year);
        Integer highPriorityTasks = taskRepository.countTasksByTeamAndPriorityAndMonth(team.getId(), TaskPriority.HIGH, month, year);

        // Get performance metrics
        Integer onTimeTasks = taskRepository.countOnTimeTasksByTeamAndMonth(team.getId(), month, year);
        Integer overdueTasks = taskRepository.countOverdueTasksByTeamAndMonth(team.getId(), month, year);
        Double onTimePercentage = doneTasks > 0 ? Math.round((onTimeTasks * 100.0 / doneTasks) * 100.0) / 100.0 : 0.0;

        // Get member summaries
        List<MemberTaskSummary> memberSummaries = generateMemberTaskSummaries(team.getId(), month, year);

        return TaskReportResponse.builder()
                .teamId(team.getId())
                .teamName(team.getName())
                .monthYear(monthYear != null ? monthYear : String.format("%02d-%d", month, year))
                .totalTasks(totalTasks)
                .todoTasks(todoTasks)
                .inProgressTasks(inProgressTasks)
                .doneTasks(doneTasks)
                .todoPercentage(todoPercentage)
                .inProgressPercentage(inProgressPercentage)
                .donePercentage(donePercentage)
                .lowPriorityTasks(lowPriorityTasks)
                .mediumPriorityTasks(mediumPriorityTasks)
                .highPriorityTasks(highPriorityTasks)
                .onTimeTasks(onTimeTasks)
                .overdueTasks(overdueTasks)
                .onTimePercentage(onTimePercentage)
                .memberSummaries(memberSummaries)
                .generatedAt(LocalDateTime.now())
                .build();
    }

    private List<MemberTaskSummary> generateMemberTaskSummaries(String teamId, Integer month, Integer year) {
        List<Task> tasks = taskRepository.findTasksByTeamAndMonth(teamId, month, year);

        if (tasks.isEmpty()) {
            return new ArrayList<>();
        }

        // Group tasks by assignee
        Map<String, List<Task>> tasksByAssignee = new HashMap<>();
        for (Task task : tasks) {
            String assigneeId = task.getAssignee().getId();
            tasksByAssignee.computeIfAbsent(assigneeId, k -> new ArrayList<>()).add(task);
        }

        List<MemberTaskSummary> summaries = new ArrayList<>();

        for (Map.Entry<String, List<Task>> entry : tasksByAssignee.entrySet()) {
            String userId = entry.getKey();
            List<Task> userTasks = entry.getValue();
            User user = userTasks.get(0).getAssignee();

            int totalTasks = userTasks.size();
            int completedTasks = (int) userTasks.stream()
                    .filter(t -> t.getStatus() == TaskStatus.DONE)
                    .count();
            Integer pendingTasks = totalTasks - completedTasks;
            Double completionRate = Math.round(completedTasks * 100.0 / totalTasks * 100.0) / 100.0;

            // Calculate on-time tasks (only for completed tasks)
            int onTimeTasks = (int) userTasks.stream()
                    .filter(t -> t.getStatus() == TaskStatus.DONE)
                    .filter(t -> t.getDeadline() == null ||
                            (t.getCompletedAt() != null &&
                                    t.getCompletedAt().toLocalDate().compareTo(ChronoLocalDate.from(t.getDeadline())) <= 0))
                    .count();

            // Calculate overdue tasks (completed late OR still pending past deadline)
            Integer overdueTasks = (int) userTasks.stream()
                    .filter(t -> {
                        if (t.getDeadline() == null) return false;
                        if (t.getStatus() == TaskStatus.DONE) {
                            // Completed but late
                            return t.getCompletedAt() != null &&
                                    t.getCompletedAt().toLocalDate().compareTo(ChronoLocalDate.from(t.getDeadline())) > 0;
                        } else {
                            return LocalDate.now().compareTo(ChronoLocalDate.from(t.getDeadline())) > 0;
                        }
                    })
                    .count();

            Double onTimeRate = completedTasks > 0 ?
                    Math.round((onTimeTasks * 100.0 / completedTasks) * 100.0) / 100.0 : 0.0;

            Integer highPriorityTasks = (int) userTasks.stream()
                    .filter(t -> t.getPriority() == TaskPriority.HIGH)
                    .count();

            Integer highPriorityCompleted = (int) userTasks.stream()
                    .filter(t -> t.getPriority() == TaskPriority.HIGH && t.getStatus() == TaskStatus.DONE)
                    .count();

            MemberTaskSummary summary = MemberTaskSummary.builder()
                    .userId(userId)
                    .memberName(user.getFirstName() + " " + user.getLastName())
                    .email(user.getEmail())
                    .totalTasks(totalTasks)
                    .completedTasks(completedTasks)
                    .pendingTasks(pendingTasks)
                    .completionRate(completionRate)
                    .onTimeTasks(onTimeTasks)
                    .overdueTasks(overdueTasks)
                    .onTimeRate(onTimeRate)
                    .highPriorityTasks(highPriorityTasks)
                    .highPriorityCompleted(highPriorityCompleted)
                    .build();

            summaries.add(summary);
        }

        summaries.sort((a, b) -> Double.compare(b.getCompletionRate(), a.getCompletionRate()));

        return summaries;
    }

    public PageResponse<TaskResponse> searchMyTasks(TaskSearchRequest request, int page, int size) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        Sort sort = buildSort(request.getSortBy(), request.getSortDirection());
        Pageable pageable = PageRequest.of(page - 1, size, sort);

        Page<Task> pageData = taskRepository.searchUserTasksSimple(
                user.getId(),
                request.getKeyword(),
                request.getStatus(),
                request.getPriority(),
                pageable
        );

        return PageResponse.<TaskResponse>builder()
                .pageSize(pageData.getSize())
                .totalPages(pageData.getTotalPages())
                .totalElements(pageData.getTotalElements())
                .data(pageData.getContent().stream()
                        .map(taskMapper::toResponse)
                        .toList())
                .build();
    }

    @PreAuthorize("hasRole('MANAGER') or hasRole('ADMIN')")
    public PageResponse<TaskResponse> searchTeamTasks(TaskSearchRequest request, int page, int size) {
        String managerEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        User manager = userRepository.findByEmail(managerEmail)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        Team team = teamRepository.findByManagerId(manager.getId())
                .orElseThrow(() -> new AppException(ErrorCode.MANAGER_NO_TEAM));

        Sort sort = buildSort(request.getSortBy(), request.getSortDirection());
        Pageable pageable = PageRequest.of(page - 1, size, sort);

        Page<Task> pageData = taskRepository.searchTeamTasksSimple(
                team.getId(),
                request.getKeyword(),
                request.getStatus(),
                request.getPriority(),
                request.getAssigneeId(),
                pageable
        );

        return PageResponse.<TaskResponse>builder()
                .pageSize(pageData.getSize())
                .totalPages(pageData.getTotalPages())
                .totalElements(pageData.getTotalElements())
                .data(pageData.getContent().stream()
                        .map(taskMapper::toResponse)
                        .toList())
                .build();
    }

    public List<TaskHistoryResponse> getTaskHistory(String taskId){
        String userEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new AppException(ErrorCode.TASK_NOT_EXISTED));

        if(user.getRole()==Role.STAFF && !user.getTeam().getId().equals(task.getTeam().getId())){
            throw new AppException(ErrorCode.STAFF_NOT_IN_TEAM);
        }

        if(user.getRole() == Role.MANAGER && !task.getTeam().getManager().getId().equals(user.getId())){
            throw new AppException(ErrorCode.MANAGER_NO_TEAM);
        }

        List<TaskHistory> taskHistories = taskHistoryRepository.findByTaskIdOrderByChangedAt(taskId);


        return taskHistories.stream()
                .map(taskHistoryMapper::toResponse)
                .toList();
    }

    @PreAuthorize("hasRole('MANAGER') or hasRole('ADMIN')")
    public TaskResponse updateTask(String taskId, TaskUpdateRequest request){
        String userEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new AppException(ErrorCode.TASK_NOT_EXISTED));

        if(user.getRole() == Role.MANAGER && !task.getTeam().getManager().getId().equals(user.getId())){
            throw new AppException(ErrorCode.MANAGER_NO_TEAM);
        }

        taskMapper.updateEntity(request, task);

        return taskMapper.toResponse(taskRepository.save(task));
    }

    private Sort buildSort(String sortBy, String sortDirection) {
        String field = "createdAt";
        Sort.Direction direction = Sort.Direction.DESC;

        if (sortBy != null && !sortBy.trim().isEmpty()) {
            switch (sortBy.toLowerCase()) {
                case "title" -> field = "title";
                case "deadline" -> field = "deadline";
                case "priority" -> field = "priority";
                case "createdat" -> field = "createdAt";
                default -> field = "createdAt";
            }
        }

        if ("ASC".equalsIgnoreCase(sortDirection)) {
            direction = Sort.Direction.ASC;
        }

        return Sort.by(direction, field);
    }


    private void logTaskHistory(Task task, User changedBy, String oldValue, String newValue) {
        TaskHistory history = TaskHistory.builder()
                .task(task)
                .changedBy(changedBy)
                .fieldName("status")
                .oldValue(oldValue)
                .newValue(newValue)
                .build();

        taskHistoryRepository.save(history);
    }
}
