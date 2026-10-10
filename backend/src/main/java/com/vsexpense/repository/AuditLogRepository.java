package com.vsexpense.repository;

import com.vsexpense.entity.AuditLog;
import com.vsexpense.enums.AuditActionType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {

    @Query("SELECT a FROM AuditLog a WHERE " +
           "(:actionType IS NULL OR a.actionType = :actionType) AND " +
           "(:entityName IS NULL OR LOWER(a.entityName) = LOWER(:entityName)) AND " +
           "(:search IS NULL OR LOWER(a.summary) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(a.adminUsername) LIKE LOWER(CONCAT('%', :search, '%'))) " +
           "ORDER BY a.createdAt DESC")
    List<AuditLog> searchAuditLogs(@Param("actionType") AuditActionType actionType,
                                  @Param("entityName") String entityName,
                                  @Param("search") String search);
}
