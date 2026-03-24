package com.aneka.alerts.dto;

import com.aneka.alerts.entity.AlertStatus;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class AlertResponseDto {
    private Long id;
    private String cameraId;
    private String eventType;
    private Double confidence;
    private LocalDateTime timestamp;
    private AlertStatus status;
    private LocalDateTime createdAt;
}
