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
public class TeamResponse {
    String id;
    String name;
    String description;
    UserResponse manager;
    UserResponse createdBy;
    List<UserResponse> staffMembers;
    Integer totalMembers;
    Boolean isActive;
    LocalDateTime createdAt;
    LocalDateTime updatedAt;
}
