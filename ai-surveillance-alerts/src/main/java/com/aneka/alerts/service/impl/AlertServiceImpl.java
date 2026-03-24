package com.aneka.alerts.service.impl;

import com.aneka.alerts.dto.AlertRequestDto;
import com.aneka.alerts.dto.AlertResponseDto;
import com.aneka.alerts.entity.Alert;
import com.aneka.alerts.entity.AlertStatus;
import com.aneka.alerts.exception.DuplicateAlertException;
import com.aneka.alerts.exception.ResourceNotFoundException;
import com.aneka.alerts.repository.AlertRepository;
import com.aneka.alerts.service.AlertService;
import com.aneka.alerts.service.EmailService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AlertServiceImpl implements AlertService {

    private static final Logger log = LoggerFactory.getLogger(AlertServiceImpl.class);

    private final AlertRepository alertRepository;
    private final EmailService emailService;

    @Value("${app.alert.duplicate-window-seconds:60}")
    private long duplicateWindowSeconds;

    @Override
    @Transactional
    public AlertResponseDto createAlert(AlertRequestDto dto) {
        log.info("Processing new alert request for cameraId: {}, eventType: {}", dto.getCameraId(), dto.getEventType());
        
        LocalDateTime eventTime = dto.getTimestamp() != null ? dto.getTimestamp() : LocalDateTime.now();
        
        // Prevent duplicate alerts
        LocalDateTime startTime = eventTime.minusSeconds(duplicateWindowSeconds);
        LocalDateTime endTime = eventTime.plusSeconds(duplicateWindowSeconds);
        
        boolean isDuplicate = alertRepository.existsByCameraIdAndEventTypeWithinTimeWindow(
                dto.getCameraId(), dto.getEventType(), startTime, endTime);
                
        if (isDuplicate) {
            log.warn("Duplicate alert detected for cameraId: {} and eventType: {} within timeframe", dto.getCameraId(), dto.getEventType());
            throw new DuplicateAlertException("Similar alert already received within the configured time window");
        }
        
        Alert alert = Alert.builder()
                .cameraId(dto.getCameraId())
                .eventType(dto.getEventType())
                .confidence(dto.getConfidence())
                .timestamp(eventTime)
                .status(AlertStatus.NEW)
                .build();
                
        Alert savedAlert = alertRepository.save(alert);
        log.info("Alert created successfully with ID: {}", savedAlert.getId());
        
        // Trigger email notification
        emailService.sendAlertEmail(savedAlert);
        
        return mapToDto(savedAlert);
    }

    @Override
    public Page<AlertResponseDto> getAllAlerts(int page, int size, String sortBy, String sortDir) {
        log.info("Fetching alerts page: {}, size: {}, sortBy: {}, sortDir: {}", page, size, sortBy, sortDir);
        Sort sort = sortDir.equalsIgnoreCase(Sort.Direction.ASC.name()) ? Sort.by(sortBy).ascending()
                : Sort.by(sortBy).descending();
        
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<Alert> alerts = alertRepository.findAll(pageable);
        
        return alerts.map(this::mapToDto);
    }

    @Override
    public AlertResponseDto getAlertById(Long id) {
        log.info("Fetching alert by ID: {}", id);
        Alert alert = alertRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Alert not found with id: " + id));
        return mapToDto(alert);
    }

    @Override
    @Transactional
    public AlertResponseDto updateAlertStatus(Long id, AlertStatus status) {
        log.info("Updating alert ID: {} to status: {}", id, status);
        Alert alert = alertRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Alert not found with id: " + id));
                
        alert.setStatus(status);
        Alert updatedAlert = alertRepository.save(alert);
        
        return mapToDto(updatedAlert);
    }

    @Override
    @Transactional
    public void deleteAlert(Long id) {
        log.info("Deleting alert ID: {}", id);
        Alert alert = alertRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Alert not found with id: " + id));
        alertRepository.delete(alert);
    }
    
    // Helper method to map Entity -> DTO
    private AlertResponseDto mapToDto(Alert alert) {
        AlertResponseDto dto = new AlertResponseDto();
        dto.setId(alert.getId());
        dto.setCameraId(alert.getCameraId());
        dto.setEventType(alert.getEventType());
        dto.setConfidence(alert.getConfidence());
        dto.setTimestamp(alert.getTimestamp());
        dto.setStatus(alert.getStatus());
        dto.setCreatedAt(alert.getCreatedAt());
        return dto;
    }
}
