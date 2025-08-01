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
@Table(name = "task_history")
@FieldDefaults(level = AccessLevel.PRIVATE)
public class TaskHistory {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    String id;

    @ManyToOne
    @JoinColumn(name = "task_id", nullable = false)
    Task task;

    @ManyToOne
    @JoinColumn(name = "changed_by", nullable = false)
    User changedBy;

    @Column(name = "field_name", length = 50)
    String fieldName;

    @Column(name = "old_value")
    String oldValue;

    @Column(name = "new_value")
    String newValue;

    @Column(name = "changed_at")
    LocalDateTime changedAt;

    @PrePersist
    void changedAt() {
        this.changedAt = LocalDateTime.now();
    }
}
