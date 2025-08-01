package com.taskKpi.utils;

import com.taskKpi.exception.AppException;
import com.taskKpi.exception.ErrorCode;

import java.time.LocalDateTime;

public class ParseMonthYear {
    public static LocalDateTime[] parseMonthYear(String monthYear) {
        if (monthYear == null || monthYear.trim().isEmpty()) {
            LocalDateTime now = LocalDateTime.now();
            return new LocalDateTime[]{now};
        }

        try {
            String[] parts = monthYear.split("-");
            if (parts.length != 2) {
                throw new AppException(ErrorCode.INVALID_MONTH_YEAR_FORMAT);
            }

            int month = Integer.parseInt(parts[0]);
            int year = Integer.parseInt(parts[1]);

            if (month < 1 || month > 12) {
                throw new AppException(ErrorCode.INVALID_MONTH_FORMAT);
            }

            return new LocalDateTime[]{LocalDateTime.of(year, month, 1, 0, 0)};
        } catch (NumberFormatException e) {
            throw new AppException(ErrorCode.INVALID_MONTH_YEAR_FORMAT);
        }
    }
}
