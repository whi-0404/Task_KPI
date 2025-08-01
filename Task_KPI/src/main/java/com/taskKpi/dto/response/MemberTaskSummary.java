package com.taskKpi.dto.response;

import lombok.*;
import lombok.experimental.FieldDefaults;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class MemberTaskSummary {
    String userId;
    String memberName;
    String email;

    Integer totalTasks;
    Integer completedTasks;
    Integer pendingTasks;
    Double completionRate;

    Integer onTimeTasks;
    Integer overdueTasks;
    Double onTimeRate;

    Integer highPriorityTasks;
    Integer highPriorityCompleted;
}
