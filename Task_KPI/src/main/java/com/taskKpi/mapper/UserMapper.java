package com.taskKpi.mapper;

import com.taskKpi.dto.request.UserCreationRequest;
import com.taskKpi.dto.request.UserUpdateRequest;
import com.taskKpi.dto.response.UserResponse;
import com.taskKpi.entity.User;
import org.mapstruct.Mapper;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;

@Mapper(componentModel = "spring", nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
public interface UserMapper {
    User toEntity(UserCreationRequest request);

    UserResponse toResponse(User user);

    void updateUser(@MappingTarget User user, UserUpdateRequest request);

//    UserDashboardResponse toDashBoardUser(User user);
}