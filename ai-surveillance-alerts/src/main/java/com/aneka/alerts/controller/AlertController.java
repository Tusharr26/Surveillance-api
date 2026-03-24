package com.aneka.alerts.controller;

import com.aneka.alerts.dto.AlertRequestDto;
import com.aneka.alerts.dto.AlertResponseDto;
import com.aneka.alerts.dto.ApiResponse;
import com.aneka.alerts.entity.AlertStatus;
import com.aneka.alerts.service.AlertService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/alerts")
@RequiredArgsConstructor
@Tag(name = "Alerts Management API", description = "APIs for creating and managing surveillance alerts")
public class AlertController {

    private final AlertService alertService;

    @Operation(summary = "Create a new alert", description = "Saves a new AI surveillance alert to the database and prevents duplicates within configured time window.")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Alert created smoothly", content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Validation Failed", content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "409", description = "Duplicate alert detected", content = @Content(schema = @Schema(implementation = ApiResponse.class)))
    })
    @PostMapping
    public ResponseEntity<ApiResponse<AlertResponseDto>> createAlert(@Valid @RequestBody AlertRequestDto alertRequestDto) {
        AlertResponseDto createdAlert = alertService.createAlert(alertRequestDto);
        return new ResponseEntity<>(ApiResponse.success("Alert created", createdAlert), HttpStatus.CREATED);
    }

    @Operation(summary = "Get all alerts with pagination", description = "Retrieves all alerts with pagination and sorting support.")
    @GetMapping
    public ResponseEntity<ApiResponse<Page<AlertResponseDto>>> getAllAlerts(
            @Parameter(description = "Page number (0-indexed)") @RequestParam(value = "page", defaultValue = "0", required = false) int page,
            @Parameter(description = "Page size") @RequestParam(value = "size", defaultValue = "10", required = false) int size,
            @Parameter(description = "Field to sort by") @RequestParam(value = "sortBy", defaultValue = "timestamp", required = false) String sortBy,
            @Parameter(description = "Sort direction (asc/desc)") @RequestParam(value = "sortDir", defaultValue = "desc", required = false) String sortDir) {
        
        Page<AlertResponseDto> resultPage = alertService.getAllAlerts(page, size, sortBy, sortDir);
        return ResponseEntity.ok(ApiResponse.success("Alerts fetched successfully", resultPage));
    }

    @Operation(summary = "Get a single alert by ID")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<AlertResponseDto>> getAlertById(@PathVariable("id") Long id) {
        AlertResponseDto alert = alertService.getAlertById(id);
        return ResponseEntity.ok(ApiResponse.success("Alert fetched successfully", alert));
    }

    @Operation(summary = "Update alert status", description = "Updates the status of an existing alert (e.g., NEW to ACKNOWLEDGED or RESOLVED)")
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<AlertResponseDto>> updateAlertStatus(
            @PathVariable("id") Long id,
            @Parameter(description = "New status state for the alert") @RequestParam("status") AlertStatus status) {
        AlertResponseDto updatedAlert = alertService.updateAlertStatus(id, status);
        return ResponseEntity.ok(ApiResponse.success("Alert status updated", updatedAlert));
    }

    @Operation(summary = "Delete an alert by ID")
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteAlert(@PathVariable("id") Long id) {
        alertService.deleteAlert(id);
        return ResponseEntity.ok(ApiResponse.success("Alert deleted successfully", null));
    }
}
