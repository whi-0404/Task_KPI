package com.taskKpi.dto.response;

import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class TaskHistoryResponse {
    String id;
    UserResponse changedBy;
    String fieldName;
    String oldValue;
    String newValue;
    LocalDateTime changedAt;
}
