package com.taskKpi.mapper;

import com.taskKpi.dto.request.TeamCreationRequest;
import com.taskKpi.dto.request.TeamUpdateRequest;
import com.taskKpi.dto.response.TeamResponse;
import com.taskKpi.entity.Team;
import org.mapstruct.*;

@Mapper(componentModel = "spring", nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
public interface TeamMapper {
    Team toEntity(TeamCreationRequest request);

    TeamResponse toResponse(Team team);

    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    void updateTeam(@MappingTarget Team team, TeamUpdateRequest request);
}
