package com.taskKpi.service;

import com.taskKpi.dto.request.AuthenticationRequest;
import com.taskKpi.dto.request.IntrospectRequest;
import com.taskKpi.dto.response.AuthenticationResponse;
import com.taskKpi.dto.response.IntrospectResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

public interface AuthenticationService {
    AuthenticationResponse authenticate(AuthenticationRequest request, HttpServletResponse response);

    IntrospectResponse introspect(IntrospectRequest request);

    void logout(HttpServletRequest request, HttpServletResponse response);

    AuthenticationResponse refreshToken(HttpServletRequest request, HttpServletResponse response);
}
