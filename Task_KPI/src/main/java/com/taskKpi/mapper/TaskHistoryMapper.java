package com.taskKpi.mapper;

import com.taskKpi.dto.response.TaskHistoryResponse;
import com.taskKpi.entity.TaskHistory;
import org.mapstruct.Mapper;
import org.mapstruct.NullValuePropertyMappingStrategy;

@Mapper(componentModel = "spring",  nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
public interface TaskHistoryMapper {
    TaskHistoryResponse toResponse(TaskHistory taskHistory);
}
