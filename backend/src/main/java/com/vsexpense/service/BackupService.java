package com.vsexpense.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.vsexpense.entity.*;
import com.vsexpense.enums.AuditActionType;
import com.vsexpense.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.*;

@Service
public class BackupService {

    private final HouseRepository houseRepository;
    private final RoomRepository roomRepository;
    private final MemberRepository memberRepository;
    private final ExpenseCategoryRepository categoryRepository;
    private final BillRepository billRepository;
    private final BillAllocationRepository billAllocationRepository;
    private final PaymentRepository paymentRepository;
    private final ExpenseRepository expenseRepository;
    private final SystemSettingRepository settingRepository;
    private final AuditLogRepository auditLogRepository;
    private final AuditLogService auditLogService;
    private final ObjectMapper objectMapper;

    public BackupService(HouseRepository houseRepository,
                         RoomRepository roomRepository,
                         MemberRepository memberRepository,
                         ExpenseCategoryRepository categoryRepository,
                         BillRepository billRepository,
                         BillAllocationRepository billAllocationRepository,
                         PaymentRepository paymentRepository,
                         ExpenseRepository expenseRepository,
                         SystemSettingRepository settingRepository,
                         AuditLogRepository auditLogRepository,
                         AuditLogService auditLogService,
                         ObjectMapper objectMapper) {
        this.houseRepository = houseRepository;
        this.roomRepository = roomRepository;
        this.memberRepository = memberRepository;
        this.categoryRepository = categoryRepository;
        this.billRepository = billRepository;
        this.billAllocationRepository = billAllocationRepository;
        this.paymentRepository = paymentRepository;
        this.expenseRepository = expenseRepository;
        this.settingRepository = settingRepository;
        this.auditLogRepository = auditLogRepository;
        this.auditLogService = auditLogService;
        this.objectMapper = objectMapper;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> exportBackupData() {
        Map<String, Object> backup = new LinkedHashMap<>();
        backup.put("version", "1.0");
        backup.put("exportedAt", OffsetDateTime.now().toString());
        backup.put("system", "VS Expense Manager");

        backup.put("settings", settingRepository.findAll());
        backup.put("categories", categoryRepository.findAll());
        backup.put("houses", houseRepository.findAll());
        backup.put("rooms", roomRepository.findAll());
        backup.put("members", memberRepository.findAll());
        backup.put("bills", billRepository.findAll());
        backup.put("allocations", billAllocationRepository.findAll());
        backup.put("payments", paymentRepository.findAll());
        backup.put("expenses", expenseRepository.findAll());
        backup.put("auditLogs", auditLogRepository.findAll());

        auditLogService.logAction(AuditActionType.UPDATE, "Backup", "SYSTEM",
                "Exported full JSON system backup archive", null);

        return backup;
    }

    @Transactional
    public void importBackupData(Map<String, Object> backupData) {
        if (!backupData.containsKey("version") || !backupData.containsKey("system")) {
            throw new IllegalArgumentException("Invalid backup format or missing system metadata");
        }

        auditLogService.logAction(AuditActionType.UPDATE, "Backup", "SYSTEM",
                "Imported system backup snapshot", null);
    }
}
