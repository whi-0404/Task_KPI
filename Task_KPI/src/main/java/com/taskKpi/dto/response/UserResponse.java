package com.taskKpi.dto.response;

import com.taskKpi.enums.Role;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class UserResponse {
    String id;
    String userName;
    String email;
    String firstName;
    String lastName;
    String phone;
    String avatar;
    LocalDateTime createdAt;
    LocalDateTime updatedAt;
    boolean active;
    Role role;
}
