package com.aneka.alerts.repository;

import com.aneka.alerts.entity.Alert;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;

@Repository
public interface AlertRepository extends JpaRepository<Alert, Long> {

    @Query("SELECT CASE WHEN COUNT(a) > 0 THEN true ELSE false END FROM Alert a " +
           "WHERE a.cameraId = :cameraId " +
           "AND a.eventType = :eventType " +
           "AND a.timestamp >= :startTime " +
           "AND a.timestamp <= :endTime")
    boolean existsByCameraIdAndEventTypeWithinTimeWindow(
            @Param("cameraId") String cameraId, 
            @Param("eventType") String eventType, 
            @Param("startTime") LocalDateTime startTime, 
            @Param("endTime") LocalDateTime endTime);

    Page<Alert> findAll(Pageable pageable);
}
