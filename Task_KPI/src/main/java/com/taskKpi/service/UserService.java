package com.taskKpi.service;

import com.taskKpi.dto.request.UserCreationRequest;
import com.taskKpi.dto.request.UserUpdateRequest;
import com.taskKpi.dto.response.PageResponse;
import com.taskKpi.dto.response.UserResponse;

public interface UserService {
    UserResponse createUser(UserCreationRequest request);

    UserResponse updateCurrentUser(UserUpdateRequest request);

    UserResponse getUserById(String userId);

//    UserResponse getUserByEmail(String email);

    UserResponse getMyInfo();

    void deleteUser(String userId);

    PageResponse<UserResponse> getAllUsers(int page, int size);

    PageResponse<UserResponse> searchUsers(String keyword, int page, int size);

    void activateUser(String userId);

    void deactivateUser(String userId);
}
