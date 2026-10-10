package com.vsexpense.controller;

import com.vsexpense.service.BackupService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Map;

@RestController
@RequestMapping("/api/backup")
@Tag(name = "Backup & Restore", description = "Endpoints for downloading and restoring system backup archives")
public class BackupController {

    private final BackupService backupService;

    public BackupController(BackupService backupService) {
        this.backupService = backupService;
    }

    @GetMapping("/export")
    @Operation(summary = "Export complete system backup as JSON")
    public ResponseEntity<Map<String, Object>> exportBackup() {
        Map<String, Object> backup = backupService.exportBackupData();
        String filename = "vs_expense_backup_" + LocalDate.now() + ".json";

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + filename)
                .contentType(MediaType.APPLICATION_JSON)
                .body(backup);
    }

    @PostMapping("/import")
    @Operation(summary = "Import and restore system backup from JSON")
    public ResponseEntity<Map<String, String>> importBackup(@RequestBody Map<String, Object> backupData) {
        backupService.importBackupData(backupData);
        return ResponseEntity.ok(Map.of("message", "Backup imported successfully"));
    }
}
