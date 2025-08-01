package com.taskKpi.repository;

import com.taskKpi.entity.TaskHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TaskHistoryRepository extends JpaRepository<TaskHistory, String> {
    List<TaskHistory> findByTaskIdOrderByChangedAt(String taskId);
}
