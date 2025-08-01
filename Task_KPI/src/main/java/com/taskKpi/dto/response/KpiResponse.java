package com.taskKpi.dto.response;

import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class KpiResponse {
    String id;
    Integer month;
    Integer year;

    String name;
    String email;

    // Raw metrics
    Double completionRate;
    Double onTimeRate;
    Double highPrioritySuccessRate;

    Double kpiScore;

    LocalDateTime calculatedAt;
}