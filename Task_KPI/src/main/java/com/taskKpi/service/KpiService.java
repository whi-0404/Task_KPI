package com.taskKpi.service;

import com.taskKpi.dto.response.KpiResponse;
import com.taskKpi.dto.response.PageResponse;
import com.taskKpi.dto.response.TeamKpiResponse;

public interface KpiService{
    void recalculateUserKpi(String userId, Integer month, Integer year);

    KpiResponse getMyKpi(Integer month, Integer year);

    TeamKpiResponse getTeamKpi(Integer month, Integer year);

    PageResponse<KpiResponse> getMyKpiHistory(int page, int size);

    KpiResponse getUserKpi(String userId, Integer monthValue, Integer yearValue);
}
