package com.taskKpi.mapper;

import com.taskKpi.dto.response.KpiResponse;
import com.taskKpi.entity.KpiRecord;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface KpiMapper {
    @Mapping(target = "completionRate", expression = "java(Math.round(kpiRecord.getCompletionRate() * 100.0) / 100.0)")
    @Mapping(target = "onTimeRate", expression = "java(Math.round(kpiRecord.getOnTimeRate() * 100.0) / 100.0)")
    @Mapping(target = "highPrioritySuccessRate", expression = "java(Math.round(kpiRecord.getHighPrioritySuccessRate() * 100.0) / 100.0)")
    @Mapping(target = "name", expression = "java(kpiRecord.getUser().getFirstName() + \" \" + kpiRecord.getUser().getLastName())")
    @Mapping(target = "email", source = "user.email")
    KpiResponse toResponse(KpiRecord kpiRecord);
}
