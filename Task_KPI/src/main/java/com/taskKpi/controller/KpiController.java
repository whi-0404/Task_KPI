package com.taskKpi.controller;

import com.taskKpi.dto.response.ApiResponse;
import com.taskKpi.dto.response.KpiResponse;
import com.taskKpi.dto.response.PageResponse;
import com.taskKpi.dto.response.TeamKpiResponse;
import com.taskKpi.exception.AppException;
import com.taskKpi.exception.ErrorCode;
import com.taskKpi.service.KpiService;
import com.taskKpi.utils.ParseMonthYear;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

import static com.taskKpi.utils.ParseMonthYear.parseMonthYear;

@RestController
@RequestMapping("/kpi")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class KpiController {
    KpiService kpiService;

    @GetMapping("/mine")
    public ApiResponse<KpiResponse> getMyKpi(
            @RequestParam(required = false) String month) {

        LocalDateTime[] parsed = parseMonthYear(month);
        Integer monthValue = parsed[0].getMonthValue();
        Integer yearValue = parsed[0].getYear();

        return ApiResponse.<KpiResponse>builder()
                .result(kpiService.getMyKpi(monthValue, yearValue))
                .build();
    }

    @GetMapping("/team")
    public ApiResponse<TeamKpiResponse> getTeamKpi(
            @RequestParam(required = false) String month) {

        LocalDateTime[] parsed = parseMonthYear(month);
        Integer monthValue = parsed[0].getMonthValue();
        Integer yearValue = parsed[0].getYear();

        return ApiResponse.<TeamKpiResponse>builder()
                .result(kpiService.getTeamKpi(monthValue, yearValue))
                .build();
    }

    @GetMapping("/{userId}")
    public ApiResponse<KpiResponse> getUserKpi(
            @RequestParam(required = false) String month, @PathVariable String userId) {

        LocalDateTime[] parsed = parseMonthYear(month);
        Integer monthValue = parsed[0].getMonthValue();
        Integer yearValue = parsed[0].getYear();

        return ApiResponse.<KpiResponse>builder()
                .result(kpiService.getUserKpi(userId, monthValue, yearValue))
                .build();
    }

    @GetMapping("/history")
    public ApiResponse<PageResponse<KpiResponse>> getMyKpiHistory(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "12") int size) {
        return ApiResponse.<PageResponse<KpiResponse>>builder()
                .result(kpiService.getMyKpiHistory(page, size))
                .build();
    }
}
