package com.taskKpi.mapper;

import com.taskKpi.dto.request.TaskCreationRequest;
import com.taskKpi.dto.request.TaskUpdateRequest;
import com.taskKpi.dto.response.TaskResponse;
import com.taskKpi.dto.response.UserResponse;
import com.taskKpi.entity.Task;
import com.taskKpi.entity.User;
import com.taskKpi.enums.TaskPriority;
import java.time.LocalDateTime;
import javax.annotation.processing.Generated;
import org.springframework.stereotype.Component;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2025-08-01T17:30:40+0700",
    comments = "version: 1.6.2, compiler: javac, environment: Java 23.0.1 (Oracle Corporation)"
)
@Component
public class TaskMapperImpl implements TaskMapper {

    @Override
    public Task toEntity(TaskCreationRequest request) {
        if ( request == null ) {
            return null;
        }

        Task.TaskBuilder task = Task.builder();

        task.title( request.getTitle() );
        task.description( request.getDescription() );
        if ( request.getPriority() != null ) {
            task.priority( Enum.valueOf( TaskPriority.class, request.getPriority() ) );
        }
        task.deadline( request.getDeadline() );

        return task.build();
    }

    @Override
    public void updateEntity(TaskUpdateRequest request, Task task) {
        if ( request == null ) {
            return;
        }

        if ( request.getTitle() != null ) {
            task.setTitle( request.getTitle() );
        }
        if ( request.getDescription() != null ) {
            task.setDescription( request.getDescription() );
        }
        if ( request.getStatus() != null ) {
            task.setStatus( request.getStatus() );
        }
        if ( request.getPriority() != null ) {
            task.setPriority( request.getPriority() );
        }
        if ( request.getDeadline() != null ) {
            task.setDeadline( request.getDeadline().atStartOfDay() );
        }
    }

    @Override
    public TaskResponse toResponse(Task task) {
        if ( task == null ) {
            return null;
        }

        TaskResponse.TaskResponseBuilder taskResponse = TaskResponse.builder();

        taskResponse.id( task.getId() );
        taskResponse.title( task.getTitle() );
        taskResponse.description( task.getDescription() );
        if ( task.getStatus() != null ) {
            taskResponse.status( task.getStatus().name() );
        }
        if ( task.getPriority() != null ) {
            taskResponse.priority( task.getPriority().name() );
        }
        taskResponse.assignee( userToUserResponse( task.getAssignee() ) );
        taskResponse.deadline( task.getDeadline() );
        taskResponse.completedAt( task.getCompletedAt() );
        taskResponse.createdAt( task.getCreatedAt() );
        taskResponse.updatedAt( task.getUpdatedAt() );

        return taskResponse.build();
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
