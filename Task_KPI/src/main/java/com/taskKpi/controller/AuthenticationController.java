package com.taskKpi.controller;

import com.nimbusds.jose.JOSEException;
import com.taskKpi.dto.request.AuthenticationRequest;
import com.taskKpi.dto.request.IntrospectRequest;
import com.taskKpi.dto.response.ApiResponse;
import com.taskKpi.dto.response.AuthenticationResponse;
import com.taskKpi.dto.response.IntrospectResponse;
import com.taskKpi.service.AuthenticationService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.web.bind.annotation.*;


@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class AuthenticationController {
    AuthenticationService authenticationService;

    @PostMapping("/login")
    ApiResponse<AuthenticationResponse> authenticate(
            @RequestBody AuthenticationRequest request, HttpServletResponse response) {
        var result = authenticationService.authenticate(request, response);
        return ApiResponse.<AuthenticationResponse>builder().result(result).build();
    }

    @PostMapping("/introspect")
    ApiResponse<IntrospectResponse> introspect(@RequestBody IntrospectRequest request) {
        var result = authenticationService.introspect(request);

        return ApiResponse.<IntrospectResponse>builder().result(result).build();
    }

    @PostMapping("/refresh")
    ApiResponse<AuthenticationResponse> refresh(HttpServletRequest request, HttpServletResponse response) {
        var result = authenticationService.refreshToken(request, response);

        return ApiResponse.<AuthenticationResponse>builder()
                .result(result)
                .build();
    }

    @PostMapping("/logout")
    ApiResponse<String> logout(HttpServletRequest request, HttpServletResponse response) {
        authenticationService.logout(request, response);

        return ApiResponse.<String>builder()
                .result("Successfully logged out")
                .build();
    }
}