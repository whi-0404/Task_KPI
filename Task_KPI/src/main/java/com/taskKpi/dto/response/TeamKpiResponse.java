package com.taskKpi.dto.response;

import lombok.*;
import lombok.experimental.FieldDefaults;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class TeamKpiResponse {
    String teamId;
    String teamName;
    Integer month;
    Integer year;
    List<KpiResponse> memberKpis;
    Double averageKpiScore;
}
