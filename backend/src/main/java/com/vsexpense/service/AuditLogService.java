package com.vsexpense.service;

import com.vsexpense.dto.AuditLogDto;
import com.vsexpense.entity.AuditLog;
import com.vsexpense.enums.AuditActionType;
import com.vsexpense.repository.AuditLogRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;

    public AuditLogService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void logAction(AuditActionType actionType, String entityName, String entityId, String summary, String details) {
        String adminUsername = getCurrentUsername();
        AuditLog log = new AuditLog(actionType, entityName, entityId, adminUsername, summary, details, null);
        auditLogRepository.save(log);
    }

    @Transactional(readOnly = true)
    public List<AuditLogDto> getAuditLogs(AuditActionType actionType, String entityName, String search) {
        return auditLogRepository.searchAuditLogs(actionType, entityName, search)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    private String getCurrentUsername() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !"anonymousUser".equals(auth.getPrincipal())) {
            return auth.getName();
        }
        return "system";
    }

    private AuditLogDto mapToDto(AuditLog log) {
        AuditLogDto dto = new AuditLogDto();
        dto.setId(log.getId());
        dto.setActionType(log.getActionType());
        dto.setEntityName(log.getEntityName());
        dto.setEntityId(log.getEntityId());
        dto.setAdminUsername(log.getAdminUsername());
        dto.setSummary(log.getSummary());
        dto.setDetails(log.getDetails());
        dto.setIpAddress(log.getIpAddress());
        dto.setCreatedAt(log.getCreatedAt());
        return dto;
    }
}
