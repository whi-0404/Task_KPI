package com.taskKpi.mapper;

import com.taskKpi.dto.request.TaskCreationRequest;
import com.taskKpi.dto.request.TaskUpdateRequest;
import com.taskKpi.dto.response.TaskResponse;
import com.taskKpi.entity.Task;
import org.mapstruct.BeanMapping;
import org.mapstruct.Mapper;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;

@Mapper(componentModel = "spring", nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
public interface TaskMapper {
    Task toEntity(TaskCreationRequest request);

    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    void updateEntity(TaskUpdateRequest request,@MappingTarget Task task);

    TaskResponse toResponse(Task task);
}
