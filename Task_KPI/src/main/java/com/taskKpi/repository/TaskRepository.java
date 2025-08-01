package com.taskKpi.repository;

import com.taskKpi.entity.Task;
import com.taskKpi.enums.TaskPriority;
import com.taskKpi.enums.TaskStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TaskRepository extends JpaRepository<Task, String> {
    @Query("SELECT t FROM Task t WHERE t.assignee.id = :assigneeId ORDER BY t.createdAt DESC")
    Page<Task> findByAssigneeId(@Param("assigneeId") String assigneeId, Pageable pageable);

    @Query("SELECT t FROM Task t WHERE t.team.id = :teamId ORDER BY t.createdAt DESC")
    Page<Task> findByTeamId(@Param("teamId") String teamId, Pageable pageable);

    @Query("SELECT t FROM Task t WHERE t.creator.id = :creatorId ORDER BY t.createdAt DESC")
    Page<Task> findByCreatorId(@Param("creatorId") String creatorId, Pageable pageable);

    @Query("SELECT COUNT(t) FROM Task t WHERE t.assignee.id = :userId AND " +
            "MONTH(t.createdAt) = :month AND YEAR(t.createdAt) = :year")
    Integer countTasksByUserAndMonth(@Param("userId") String userId,
                                         @Param("month") Integer month,
                                     @Param("year") Integer year);

    @Query("SELECT COUNT(t) FROM Task t WHERE t.assignee.id = :userId AND t.status = 'DONE' AND " +
            "MONTH(t.createdAt) = :month AND YEAR(t.createdAt) = :year")
    Integer countCompletedTasksByUserAndMonth(@Param("userId") String userId,
                                              @Param("month") Integer month,
                                              @Param("year") Integer year);

    @Query("SELECT COUNT(t) FROM Task t WHERE t.assignee.id = :userId AND t.status = 'DONE' AND " +
            "t.completedAt <= t.deadline AND MONTH(t.createdAt) = :month AND YEAR(t.createdAt) = :year")
    Integer countOnTimeCompletedTasksByUserAndMonth(@Param("userId") String userId,
                                                    @Param("month") Integer month,
                                                    @Param("year") Integer year);

    @Query("SELECT COUNT(t) FROM Task t WHERE t.assignee.id = :userId AND t.priority = 'HIGH' AND " +
            "MONTH(t.createdAt) = :month AND YEAR(t.createdAt) = :year")
    Integer countHighPriorityTasksByUserAndMonth(@Param("userId") String userId,
                                                 @Param("month") Integer month,
                                                 @Param("year") Integer year);

    @Query("SELECT COUNT(t) FROM Task t WHERE t.assignee.id = :userId AND t.priority = 'HIGH' AND " +
            "t.status = 'DONE' AND MONTH(t.createdAt) = :month AND YEAR(t.createdAt) = :year")
    Integer countHighPriorityCompletedTasksByUserAndMonth(@Param("userId") String userId,
                                                          @Param("month") Integer month,
                                                          @Param("year") Integer year);

    @Query("SELECT COUNT(t) FROM Task t WHERE t.team.id = :teamId AND t.status = :status AND " +
            "MONTH(t.createdAt) = :month AND YEAR(t.createdAt) = :year")
    Integer countTasksByTeamAndStatusAndMonth(@Param("teamId") String teamId,
                                              @Param("status") TaskStatus status,
                                              @Param("month") Integer month,
                                              @Param("year") Integer year);

    @Query("SELECT COUNT(t) FROM Task t WHERE t.team.id = :teamId AND t.priority = :priority AND " +
            "MONTH(t.createdAt) = :month AND YEAR(t.createdAt) = :year")
    Integer countTasksByTeamAndPriorityAndMonth(@Param("teamId") String teamId,
                                                @Param("priority") TaskPriority priority,
                                                @Param("month") Integer month,
                                                @Param("year") Integer year);

    @Query("SELECT COUNT(t) FROM Task t WHERE t.team.id = :teamId AND t.status = 'DONE' AND " +
            "(t.completedAt <= t.deadline OR t.deadline IS NULL) AND " +
            "MONTH(t.createdAt) = :month AND YEAR(t.createdAt) = :year")
    Integer countOnTimeTasksByTeamAndMonth(@Param("teamId") String teamId,
                                           @Param("month") Integer month,
                                           @Param("year") Integer year);

    @Query("SELECT COUNT(t) FROM Task t WHERE t.team.id = :teamId AND " +
            "t.deadline IS NOT NULL AND " +
            "MONTH(t.createdAt) = :month AND YEAR(t.createdAt) = :year AND " +
            "(" +
            "(t.status = 'DONE' AND t.completedAt > t.deadline) OR " +
            "(t.status != 'DONE' AND CURRENT_DATE > t.deadline)" +
            ")")
    Integer countOverdueTasksByTeamAndMonth(@Param("teamId") String teamId,
                                            @Param("month") Integer month,
                                            @Param("year") Integer year);

    @Query("SELECT t FROM Task t WHERE t.team.id = :teamId AND " +
            "MONTH(t.createdAt) = :month AND YEAR(t.createdAt) = :year " +
            "ORDER BY t.assignee.id, t.createdAt")
    List<Task> findTasksByTeamAndMonth(@Param("teamId") String teamId,
                                       @Param("month") Integer month,
                                       @Param("year") Integer year);


    @Query("SELECT t FROM Task t WHERE t.assignee.id = :userId AND " +
            "(:keyword IS NULL OR :keyword = '' OR " +
            "LOWER(t.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(t.description) LIKE LOWER(CONCAT('%', :keyword, '%'))" +
            ") AND " +
            "(:status IS NULL OR t.status = :status) AND " +
            "(:priority IS NULL OR t.priority = :priority)")
    Page<Task> searchUserTasksSimple(@Param("userId") String userId,
                                     @Param("keyword") String keyword,
                                     @Param("status") TaskStatus status,
                                     @Param("priority") TaskPriority priority,
                                     Pageable pageable);

    @Query("SELECT t FROM Task t WHERE t.team.id = :teamId AND " +
            "(:keyword IS NULL OR :keyword = '' OR " +
            "LOWER(t.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(t.description) LIKE LOWER(CONCAT('%', :keyword, '%'))" +
            ") AND " +
            "(:status IS NULL OR t.status = :status) AND " +
            "(:priority IS NULL OR t.priority = :priority) AND " +
            "(:assigneeId IS NULL OR :assigneeId = '' OR t.assignee.id = :assigneeId)")
    Page<Task> searchTeamTasksSimple(@Param("teamId") String teamId,
                                     @Param("keyword") String keyword,
                                     @Param("status") TaskStatus status,
                                     @Param("priority") TaskPriority priority,
                                     @Param("assigneeId") String assigneeId,
                                     Pageable pageable);
}
