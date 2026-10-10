package com.vsexpense.controller;

import com.vsexpense.dto.SystemSettingsDto;
import com.vsexpense.service.SystemSettingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/settings")
@Tag(name = "System Settings", description = "Endpoints for managing global system preferences and settings")
public class SystemSettingController {

    private final SystemSettingService settingService;

    public SystemSettingController(SystemSettingService settingService) {
        this.settingService = settingService;
    }

    @GetMapping
    @Operation(summary = "Get global system settings")
    public ResponseEntity<SystemSettingsDto> getSettings() {
        return ResponseEntity.ok(settingService.getSettings());
    }

    @PutMapping
    @Operation(summary = "Update global system settings")
    public ResponseEntity<SystemSettingsDto> updateSettings(@RequestBody SystemSettingsDto dto) {
        return ResponseEntity.ok(settingService.updateSettings(dto));
    }
}
