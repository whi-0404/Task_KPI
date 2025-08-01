package com.taskKpi.controller;

import com.taskKpi.dto.request.UserCreationRequest;
import com.taskKpi.dto.request.UserUpdateRequest;
import com.taskKpi.dto.response.ApiResponse;
import com.taskKpi.dto.response.PageResponse;
import com.taskKpi.dto.response.UserResponse;
import com.taskKpi.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import com.taskKpi.enums.Role;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
public class UserController {
    private final UserService userService;

    @PostMapping("/register/staff")
    public ApiResponse<UserResponse> createStaff(@Valid @RequestBody UserCreationRequest request) {
        request.setRole(Role.STAFF);
        return ApiResponse.<UserResponse>builder()
                .result(userService.createUser(request))
                .build();
    }

    @PostMapping("/register/manager")
    public ApiResponse<UserResponse> createManager(@Valid @RequestBody UserCreationRequest request) {
        request.setRole(Role.MANAGER);
        return ApiResponse.<UserResponse>builder()
                .result(userService.createUser(request))
                .build();
    }

    @PostMapping("/register/admin")
    public ApiResponse<UserResponse> createAdmin(@Valid @RequestBody UserCreationRequest request) {
        request.setRole(Role.ADMIN);
        return ApiResponse.<UserResponse>builder()
                .result(userService.createUser(request))
                .build();
    }

    @GetMapping("/my-info")
    public ApiResponse<UserResponse> getMyInfo() {
        return ApiResponse.<UserResponse>builder()
                .result(userService.getMyInfo())
                .build();
    }

    @PutMapping("/my-info")
    public ApiResponse<UserResponse> updateCurrentUser(@Valid @RequestBody UserUpdateRequest request) {
        return ApiResponse.<UserResponse>builder()
                .result(userService.updateCurrentUser(request))
                .build();
    }

    @GetMapping("/{userId}")
    public ApiResponse<UserResponse> getUserById(@PathVariable String userId) {
        return ApiResponse.<UserResponse>builder()
                .result(userService.getUserById(userId))
                .build();
    }

    @DeleteMapping("/{userId}")
    public ApiResponse<String> deleteUser(@PathVariable String userId) {
        userService.deleteUser(userId);
        return ApiResponse.<String>builder()
                .result("User has been deleted")
                .build();
    }

    @GetMapping
    public ApiResponse<PageResponse<UserResponse>> getAllUsers(@RequestParam(value = "page", defaultValue = "1") int page,
                                                               @RequestParam(value = "size", defaultValue = "10") int size) {
        return ApiResponse.<PageResponse<UserResponse>>builder()
                .result(userService.getAllUsers(page, size))
                .build();
    }

    @GetMapping("/search")
    public ApiResponse<PageResponse<UserResponse>> searchUsers(@RequestParam(value = "keyword", defaultValue = "") String keyword,
                                                               @RequestParam(value = "page", defaultValue = "1") int page,
                                                               @RequestParam(value = "size", defaultValue = "10") int size) {
        return ApiResponse.<PageResponse<UserResponse>>builder()
                .result(userService.searchUsers(keyword, page, size))
                .build();
    }

    @PutMapping("/{userId}/activate")
    public ApiResponse<String> activeUser(@PathVariable String userId){
        userService.activateUser(userId);
        return ApiResponse.<String>builder()
                .result("User activated successfully!!")
                .build();
    }

    @PutMapping("/{userId}/deactivate")
    public ApiResponse<String> deactiveUser(@PathVariable String userId){
        userService.deactivateUser(userId);
        return ApiResponse.<String>builder()
                .result("User deactivated successfully!!")
                .build();
    }
}