package com.taskKpi.mapper;

import com.taskKpi.dto.request.TeamCreationRequest;
import com.taskKpi.dto.request.TeamUpdateRequest;
import com.taskKpi.dto.response.TeamResponse;
import com.taskKpi.dto.response.UserResponse;
import com.taskKpi.entity.Team;
import com.taskKpi.entity.User;
import java.util.ArrayList;
import java.util.List;
import javax.annotation.processing.Generated;
import org.springframework.stereotype.Component;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2025-08-01T17:30:40+0700",
    comments = "version: 1.6.2, compiler: javac, environment: Java 23.0.1 (Oracle Corporation)"
)
@Component
public class TeamMapperImpl implements TeamMapper {

    @Override
    public Team toEntity(TeamCreationRequest request) {
        if ( request == null ) {
            return null;
        }

        Team.TeamBuilder team = Team.builder();

        team.name( request.getName() );
        team.description( request.getDescription() );

        return team.build();
    }

    @Override
    public TeamResponse toResponse(Team team) {
        if ( team == null ) {
            return null;
        }

        TeamResponse.TeamResponseBuilder teamResponse = TeamResponse.builder();

        teamResponse.id( team.getId() );
        teamResponse.name( team.getName() );
        teamResponse.description( team.getDescription() );
        teamResponse.manager( userToUserResponse( team.getManager() ) );
        teamResponse.createdBy( userToUserResponse( team.getCreatedBy() ) );
        teamResponse.staffMembers( userListToUserResponseList( team.getStaffMembers() ) );
        teamResponse.isActive( team.getIsActive() );
        teamResponse.createdAt( team.getCreatedAt() );
        teamResponse.updatedAt( team.getUpdatedAt() );

        return teamResponse.build();
    }

    @Override
    public void updateTeam(Team team, TeamUpdateRequest request) {
        if ( request == null ) {
            return;
        }

        if ( request.getName() != null ) {
            team.setName( request.getName() );
        }
        if ( request.getDescription() != null ) {
            team.setDescription( request.getDescription() );
        }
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

    protected List<UserResponse> userListToUserResponseList(List<User> list) {
        if ( list == null ) {
            return null;
        }

        List<UserResponse> list1 = new ArrayList<UserResponse>( list.size() );
        for ( User user : list ) {
            list1.add( userToUserResponse( user ) );
        }

        return list1;
    }
}
