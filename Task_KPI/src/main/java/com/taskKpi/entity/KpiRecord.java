package com.taskKpi.entity;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;

@Entity
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "kpi_records", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"user_id", "month", "year"})
})
@FieldDefaults(level = AccessLevel.PRIVATE)
public class KpiRecord {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    String id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    User user;

    @ManyToOne
    @JoinColumn(name = "team_id", nullable = false)
    Team team;

    @Column(nullable = false)
    Integer month;

    @Column(nullable = false)
    Integer year;

    @Column(name = "total_tasks")
    @Builder.Default
    Integer totalTasks = 0;

    @Column(name = "completed_tasks")
    @Builder.Default
    Integer completedTasks = 0;

    @Column(name = "on_time_completed")
    @Builder.Default
    Integer onTimeCompleted = 0;

    @Column(name = "high_priority_assigned")
    @Builder.Default
    Integer highPriorityAssigned = 0;

    @Column(name = "high_priority_completed")
    @Builder.Default
    Integer highPriorityCompleted = 0;

    @Column(name = "kpi_score")
    @Builder.Default
    Double kpiScore = 0.0;

    @Column(name = "calculated_at")
    LocalDateTime calculatedAt;

    @Column(name = "updated_at")
    LocalDateTime updatedAt;

    @PrePersist
    void createdAt() {
        this.calculatedAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }
    @PreUpdate
    void updatedAt() {
        this.updatedAt = LocalDateTime.now();
    }

    public double getCompletionRate() {
        if (totalTasks == 0) return 0.0;
        return (double) completedTasks / totalTasks * 100.0;
    }

    public double getOnTimeRate() {
        if (completedTasks == 0) return 0.0;
        return (double) onTimeCompleted / completedTasks * 100.0;
    }

    public double getHighPrioritySuccessRate() {
        if (highPriorityAssigned == 0) return 0.0;
        return (double) highPriorityCompleted / highPriorityAssigned * 100.0;
    }

    public void calculateAndSetKpiScore() {
        double score = (getCompletionRate() * 0.4) +
                (getOnTimeRate() * 0.3) +
                (getHighPrioritySuccessRate() * 0.3);
        this.kpiScore = Math.round(score * 100.0) / 100.0;
    }
}
