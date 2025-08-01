package com.taskKpi.dto.request;

import com.taskKpi.enums.TaskPriority;
import com.taskKpi.enums.TaskStatus;
import jakarta.validation.constraints.Size;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class TaskUpdateRequest {
    @Size(max = 200, message = "Title must not exceed 200 characters")
    String title;

    @Size(max = 1000, message = "Description must not exceed 1000 characters")
    String description;

    TaskStatus status;
    TaskPriority priority;
    String assigneeId;
    LocalDate deadline;
}
