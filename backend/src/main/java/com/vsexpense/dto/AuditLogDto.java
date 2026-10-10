package com.vsexpense.dto;

import com.vsexpense.enums.AuditActionType;
import java.time.OffsetDateTime;

public class AuditLogDto {
    private Long id;
    private AuditActionType actionType;
    private String entityName;
    private String entityId;
    private String adminUsername;
    private String summary;
    private String details;
    private String ipAddress;
    private OffsetDateTime createdAt;

    public AuditLogDto() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public AuditActionType getActionType() { return actionType; }
    public void setActionType(AuditActionType actionType) { this.actionType = actionType; }

    public String getEntityName() { return entityName; }
    public void setEntityName(String entityName) { this.entityName = entityName; }

    public String getEntityId() { return entityId; }
    public void setEntityId(String entityId) { this.entityId = entityId; }

    public String getAdminUsername() { return adminUsername; }
    public void setAdminUsername(String adminUsername) { this.adminUsername = adminUsername; }

    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }

    public String getDetails() { return details; }
    public void setDetails(String details) { this.details = details; }

    public String getIpAddress() { return ipAddress; }
    public void setIpAddress(String ipAddress) { this.ipAddress = ipAddress; }

    public OffsetDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(OffsetDateTime createdAt) { this.createdAt = createdAt; }
}
