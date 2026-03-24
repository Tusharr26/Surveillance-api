package com.aneka.alerts.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Schema(description = "Request DTO for creating an AI Surveillance Alert")
public class AlertRequestDto {

    @NotBlank(message = "Camera ID is required")
    @Schema(description = "Identifier for the camera generating the alert", example = "CAM_001")
    private String cameraId;

    @NotBlank(message = "Event type is required")
    @Schema(description = "Type of AI event detected", example = "PERSON_DETECTED")
    private String eventType;

    @NotNull(message = "Confidence score is required")
    @DecimalMin(value = "0.0", message = "Confidence must be at least 0.0")
    @DecimalMax(value = "1.0", message = "Confidence must be at most 1.0")
    @Schema(description = "AI confidence score between 0.0 and 1.0", example = "0.95")
    private Double confidence;

    @Schema(description = "Original timestamp of the event. Defaults to current time if not provided.", example = "2024-03-24T10:15:30")
    private LocalDateTime timestamp;
}
