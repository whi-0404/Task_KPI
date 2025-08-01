package com.taskKpi.dto.request;

import com.taskKpi.enums.TaskPriority;
import com.taskKpi.enums.TaskStatus;
import lombok.*;
import lombok.experimental.FieldDefaults;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class TaskSearchRequest {
    String keyword;

    TaskStatus status;
    TaskPriority priority;
    String assigneeId;

    String sortBy;
    String sortDirection;
}
