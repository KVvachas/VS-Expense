package com.vsexpense.controller;

import com.vsexpense.dto.AuditLogDto;
import com.vsexpense.enums.AuditActionType;
import com.vsexpense.service.AuditLogService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/audit-logs")
@Tag(name = "Audit Trail", description = "Endpoints for viewing administrative audit logs")
public class AuditLogController {

    private final AuditLogService auditLogService;

    public AuditLogController(AuditLogService auditLogService) {
        this.auditLogService = auditLogService;
    }

    @GetMapping
    @Operation(summary = "Search audit logs")
    public ResponseEntity<List<AuditLogDto>> getAuditLogs(
            @RequestParam(required = false) AuditActionType actionType,
            @RequestParam(required = false) String entityName,
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(auditLogService.getAuditLogs(actionType, entityName, search));
    }
}
