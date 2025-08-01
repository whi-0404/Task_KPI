package com.taskKpi.service.impl;

import com.taskKpi.dto.response.KpiResponse;
import com.taskKpi.dto.response.PageResponse;
import com.taskKpi.dto.response.TeamKpiResponse;
import com.taskKpi.entity.KpiRecord;
import com.taskKpi.entity.Team;
import com.taskKpi.entity.User;
import com.taskKpi.enums.Role;
import com.taskKpi.exception.AppException;
import com.taskKpi.exception.ErrorCode;
import com.taskKpi.mapper.KpiMapper;
import com.taskKpi.repository.KpiRecordRepository;
import com.taskKpi.repository.TaskRepository;
import com.taskKpi.repository.TeamRepository;
import com.taskKpi.repository.UserRepository;
import com.taskKpi.service.KpiService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@Slf4j
public class KpiServiceImpl implements KpiService {
    KpiRecordRepository kpiRecordRepository;
    TaskRepository taskRepository;
    UserRepository userRepository;
    TeamRepository teamRepository;
    KpiMapper kpiMapper;

    public void recalculateUserKpi(String userId, Integer month, Integer year) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        if(user.getRole() != Role.STAFF)
            throw new AppException(ErrorCode.USER_HAS_NOT_KPI);

        Team team = user.getTeam();
        if (team == null) {
            throw new AppException(ErrorCode.STAFF_NOT_IN_TEAM);
        }

        Integer totalTasks = taskRepository.countTasksByUserAndMonth(userId, month, year);
        Integer completedTasks = taskRepository.countCompletedTasksByUserAndMonth(userId, month, year);
        Integer onTimeCompleted = taskRepository.countOnTimeCompletedTasksByUserAndMonth(userId, month, year);
        Integer highPriorityAssigned = taskRepository.countHighPriorityTasksByUserAndMonth(userId, month, year);
        Integer highPriorityCompleted = taskRepository.countHighPriorityCompletedTasksByUserAndMonth(userId, month, year);

        KpiRecord kpiRecord = kpiRecordRepository.findByUserIdAndMonthAndYear(userId, month, year)
                .orElse(KpiRecord.builder()
                        .user(user)
                        .team(team)
                        .month(month)
                        .year(year)
                        .build());

        // Set raw data
        kpiRecord.setTotalTasks(totalTasks);
        kpiRecord.setCompletedTasks(completedTasks);
        kpiRecord.setOnTimeCompleted(onTimeCompleted);
        kpiRecord.setHighPriorityAssigned(highPriorityAssigned);
        kpiRecord.setHighPriorityCompleted(highPriorityCompleted);

        kpiRecord.calculateAndSetKpiScore();

        kpiRecordRepository.save(kpiRecord);
    }

    @PreAuthorize("hasRole('MANAGER')")
    public TeamKpiResponse getTeamKpi(Integer month, Integer year) {
        String managerEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        User manager = userRepository.findByEmail(managerEmail)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        Team team = teamRepository.findByManagerId(manager.getId())
                .orElseThrow(() -> new AppException(ErrorCode.MANAGER_NO_TEAM));

        // Use current month/year if not specified
        if (month == null) month = LocalDateTime.now().getMonthValue();
        if (year == null) year = LocalDateTime.now().getYear();

        // CHỈ recalculate cho tháng hiện tại
        LocalDateTime now = LocalDateTime.now();
        boolean isCurrentMonth = (month == now.getMonthValue() && year == now.getYear());

        if (isCurrentMonth) {
            // Recalculate for current month only
            List<User> members = team.getStaffMembers();
            for (User member : members) {
                recalculateUserKpi(member.getId(), month, year);
            }
        }

        List<KpiRecord> kpiRecords = kpiRecordRepository.findByTeamIdAndMonthAndYear(team.getId(), month, year);

        // Calculate team averages từ stored kpiScore
        double averageKpiScore = kpiRecords.stream()
                .mapToDouble(KpiRecord::getKpiScore)
                .average()
                .orElse(0.0);

        averageKpiScore = Math.round(averageKpiScore * 100.0) / 100.0;

        return TeamKpiResponse.builder()
                .teamId(team.getId())
                .teamName(team.getName())
                .month(month)
                .year(year)
                .memberKpis(kpiRecords.stream().map(kpiMapper::toResponse).toList())
                .averageKpiScore(averageKpiScore)
                .build();
    }

    @PreAuthorize("hasRole('STAFF')")
    public KpiResponse getMyKpi(Integer month, Integer year) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        if (month == null) month = LocalDateTime.now().getMonthValue();
        if (year == null) year = LocalDateTime.now().getYear();

        /// CHỈ recalculate nếu là tháng HIỆN TẠI (ongoing month)
        LocalDateTime now = LocalDateTime.now();
        boolean isCurrentMonth = (month == now.getMonthValue() && year == now.getYear());

        if (isCurrentMonth) {
            // Tháng hiện tại: recalculate để có data fresh
            recalculateUserKpi(user.getId(), month, year);
        }
        // Tháng cũ: CHỈ lấy từ DB, KHÔNG recalculate

        KpiRecord kpiRecord = kpiRecordRepository.findByUserIdAndMonthAndYear(user.getId(), month, year)
                .orElseThrow(() -> new AppException(ErrorCode.KPI_NOT_EXISTED));

        return kpiMapper.toResponse(kpiRecord);
    }

    @PreAuthorize("hasRole('ADMIN') or hasRole('MANAGER')")
    public KpiResponse getUserKpi(String userId, Integer month, Integer year) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        User staff = userRepository.findById(userId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        if(user.getRole() == Role.MANAGER){
            Team team = teamRepository.findByManagerId(user.getId())
                    .orElseThrow(() -> new AppException(ErrorCode.MANAGER_NO_TEAM));

            if(!staff.getTeam().getId().equals(team.getId())){
                throw new AppException(ErrorCode.STAFF_NOT_IN_MANAGER_TEAM);
            }
        }

        KpiRecord kpiRecord = kpiRecordRepository.findByUserIdAndMonthAndYear(userId, month, year)
                .orElseThrow(() -> new AppException(ErrorCode.KPI_NOT_EXISTED));

        return kpiMapper.toResponse(kpiRecord);
    }

    public PageResponse<KpiResponse> getMyKpiHistory(int page, int size) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        Pageable pageable = PageRequest.of(page - 1, size);
        Page<KpiRecord> pageData = kpiRecordRepository.findByUserIdOrderByDate(user.getId(), pageable);

        return PageResponse.<KpiResponse>builder()
                .pageSize(pageData.getSize())
                .totalPages(pageData.getTotalPages())
                .totalElements(pageData.getTotalElements())
                .data(pageData.getContent().stream()
                        .map(kpiMapper::toResponse)
                        .toList())
                .build();
    }
}
