package com.aneka.alerts.service;

import com.aneka.alerts.dto.AlertRequestDto;
import com.aneka.alerts.dto.AlertResponseDto;
import com.aneka.alerts.entity.AlertStatus;
import org.springframework.data.domain.Page;

public interface AlertService {
    
    AlertResponseDto createAlert(AlertRequestDto alertRequestDto);
    
    Page<AlertResponseDto> getAllAlerts(int page, int size, String sortBy, String sortDir);
    
    AlertResponseDto getAlertById(Long id);
    
    AlertResponseDto updateAlertStatus(Long id, AlertStatus status);
    
    void deleteAlert(Long id);
}
