package com.taskKpi.dto.response;

import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class TaskReportResponse {
    String teamId;
    String teamName;
    String monthYear;

    Integer totalTasks;
    Integer todoTasks;
    Integer inProgressTasks;
    Integer doneTasks;

    Double todoPercentage;
    Double inProgressPercentage;
    Double donePercentage;

    Integer lowPriorityTasks;
    Integer mediumPriorityTasks;
    Integer highPriorityTasks;

    Integer onTimeTasks;
    Integer overdueTasks;
    Double onTimePercentage;

    // Member performance
    List<MemberTaskSummary> memberSummaries;

    LocalDateTime generatedAt;
}
