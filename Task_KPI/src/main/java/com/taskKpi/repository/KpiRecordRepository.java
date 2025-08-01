package com.taskKpi.repository;

import com.taskKpi.entity.KpiRecord;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface KpiRecordRepository extends JpaRepository<KpiRecord, Long> {
    Optional<KpiRecord> findByUserIdAndMonthAndYear(String userId, Integer month, Integer year);

    @Query("SELECT k FROM KpiRecord k WHERE k.user.id = :userId ORDER BY k.year DESC, k.month DESC")
    Page<KpiRecord> findByUserIdOrderByDate(@Param("userId") String userId, Pageable pageable);

    @Query("SELECT k FROM KpiRecord k WHERE k.team.id = :teamId AND k.month = :month AND k.year = :year")
    List<KpiRecord> findByTeamIdAndMonthAndYear(@Param("teamId") String teamId,
                                                @Param("month") Integer month,
                                                @Param("year") Integer year);
}