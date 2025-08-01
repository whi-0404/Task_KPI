package com.taskKpi.repository;

import com.taskKpi.entity.Team;
import com.taskKpi.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TeamRepository extends JpaRepository<Team, String> {
    Optional<Team> findByManagerId(String managerId);

    @Query("SELECT t FROM Team t WHERE t.isActive = true")
    Page<Team> findAllActive(Pageable pageable);

    @Query("SELECT t FROM Team t WHERE t.isActive = true AND " +
            "(LOWER(t.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(t.description) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    Page<Team> searchActiveTeams(@Param("keyword") String keyword, Pageable pageable);

    boolean existsByManagerId(String managerId);

    @Query("SELECT COUNT(u) FROM User u WHERE u.team.id = :teamId")
    Integer countMembersByTeamId(@Param("teamId") String teamId);
}