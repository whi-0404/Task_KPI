package com.taskKpi.mapper;

import com.taskKpi.dto.response.TaskHistoryResponse;
import com.taskKpi.dto.response.UserResponse;
import com.taskKpi.entity.TaskHistory;
import com.taskKpi.entity.User;
import javax.annotation.processing.Generated;
import org.springframework.stereotype.Component;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2025-08-01T17:30:40+0700",
    comments = "version: 1.6.2, compiler: javac, environment: Java 23.0.1 (Oracle Corporation)"
)
@Component
public class TaskHistoryMapperImpl implements TaskHistoryMapper {

    @Override
    public TaskHistoryResponse toResponse(TaskHistory taskHistory) {
        if ( taskHistory == null ) {
            return null;
        }

        TaskHistoryResponse.TaskHistoryResponseBuilder taskHistoryResponse = TaskHistoryResponse.builder();

        taskHistoryResponse.id( taskHistory.getId() );
        taskHistoryResponse.changedBy( userToUserResponse( taskHistory.getChangedBy() ) );
        taskHistoryResponse.fieldName( taskHistory.getFieldName() );
        taskHistoryResponse.oldValue( taskHistory.getOldValue() );
        taskHistoryResponse.newValue( taskHistory.getNewValue() );
        taskHistoryResponse.changedAt( taskHistory.getChangedAt() );

        return taskHistoryResponse.build();
    }

    protected UserResponse userToUserResponse(User user) {
        if ( user == null ) {
            return null;
        }

        UserResponse.UserResponseBuilder userResponse = UserResponse.builder();

        userResponse.id( user.getId() );
        userResponse.userName( user.getUserName() );
        userResponse.email( user.getEmail() );
        userResponse.firstName( user.getFirstName() );
        userResponse.lastName( user.getLastName() );
        userResponse.phone( user.getPhone() );
        userResponse.avatar( user.getAvatar() );
        userResponse.createdAt( user.getCreatedAt() );
        userResponse.updatedAt( user.getUpdatedAt() );
        userResponse.active( user.isActive() );
        userResponse.role( user.getRole() );

        return userResponse.build();
    }
}
