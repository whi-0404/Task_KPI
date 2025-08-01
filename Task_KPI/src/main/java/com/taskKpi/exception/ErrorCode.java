package com.taskKpi.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;

@Getter
public enum ErrorCode {
    UNCATEGORIZED_EXCEPTION(9999, "Uncategorized error", HttpStatus.INTERNAL_SERVER_ERROR),
    INVALID_KEY(1001, "Invalid message key", HttpStatus.BAD_REQUEST),
    ACCESS_DENIED(1002, "Access denied", HttpStatus.FORBIDDEN),
    INVALID_MONTH_YEAR_FORMAT(1003, "Invalid month year format", HttpStatus.BAD_REQUEST),
    INVALID_MONTH_FORMAT(1004, "Invalid month format", HttpStatus.BAD_REQUEST),

    // Authenticate errors 1101 - 1199
    UNAUTHENTICATED(1101, "Invalid credentials", HttpStatus.UNAUTHORIZED),
    UNAUTHORIZED(1102, "You do not have permission", HttpStatus.FORBIDDEN),
    EXPIRED_TOKEN(1103, "Token has expired", HttpStatus.UNAUTHORIZED),

    // User errors 1201 - 1299
    USER_EXISTED(1201, "User already exists", HttpStatus.BAD_REQUEST),
    EMAIL_EXISTED(1202, "Email already exists", HttpStatus.BAD_REQUEST),
    USERNAME_INVALID(1203, "Username must be at least 3 characters", HttpStatus.BAD_REQUEST),
    PASSWORD_INVALID(1204, "Password must be at least 8 characters", HttpStatus.BAD_REQUEST),
    USER_NOT_EXISTED(1205, "User not found", HttpStatus.NOT_FOUND),
    USER_DEACTIVATED(1206, "User account has been deactivated", HttpStatus.FORBIDDEN),
    INVALID_ROLE(1207, "Invalid role", HttpStatus.BAD_REQUEST),
    MANAGER_ALREADY_HAS_TEAM(1208, "Manager already has team", HttpStatus.BAD_REQUEST),

    //Team errors 1301 - 1399
    TEAM_NOT_EXISTED(1301, "Team not existed", HttpStatus.BAD_REQUEST),
    INVALID_ROLE_APPLY_TEAM(1302, "Only staff can have team member", HttpStatus.BAD_REQUEST),
    STAFF_ALREADY_IN_TEAM(1303, "Staff already has team", HttpStatus.BAD_REQUEST),
    STAFF_NOT_IN_MANAGER_TEAM(1304, "Staff not in manager team current", HttpStatus.BAD_REQUEST),
    STAFF_NOT_IN_TEAM(1305, "Staff not in team", HttpStatus.BAD_REQUEST),
    MANAGER_NO_TEAM(1306, "Manager does not have team", HttpStatus.BAD_REQUEST),

    //Task errors 1401 - 1499
    TASK_NOT_EXISTED(1401, "Task not existed", HttpStatus.BAD_REQUEST),

    //KPI errors 1501 - 1599
    USER_HAS_NOT_KPI(1501, "User has not kpi", HttpStatus.BAD_REQUEST),
    KPI_NOT_EXISTED(1502, "KPI not existed", HttpStatus.BAD_REQUEST),
    ;


    ErrorCode(int code, String message, HttpStatusCode statusCode) {
        this.code = code;
        this.message = message;
        this.statusCode = statusCode;
    }

    private final int code;
    private final String message;
    private final HttpStatusCode statusCode;
}
