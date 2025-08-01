package com.taskKpi.dto.response;

import com.taskKpi.exception.ErrorCode;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class IntrospectResponse {
    boolean valid;
    ErrorCode errorCode;
}
