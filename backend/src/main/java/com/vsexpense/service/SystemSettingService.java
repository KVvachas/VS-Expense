package com.vsexpense.service;

import com.vsexpense.dto.SystemSettingsDto;
import com.vsexpense.entity.SystemSetting;
import com.vsexpense.enums.AuditActionType;
import com.vsexpense.repository.SystemSettingRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class SystemSettingService {

    private final SystemSettingRepository settingRepository;
    private final AuditLogService auditLogService;

    public SystemSettingService(SystemSettingRepository settingRepository,
                                AuditLogService auditLogService) {
        this.settingRepository = settingRepository;
        this.auditLogService = auditLogService;
    }

    @PostConstruct
    @Transactional
    public void initDefaults() {
        saveDefaultIfMissing("currency_symbol", "₹", "Currency symbol");
        saveDefaultIfMissing("currency_code", "INR", "Currency ISO code");
        saveDefaultIfMissing("timezone", "Asia/Kolkata", "Default system timezone");
        saveDefaultIfMissing("grace_period_days", "5", "Grace period in days for overdue bills");
        saveDefaultIfMissing("receipt_prefix", "RCP-", "Prefix for generated receipts");
        saveDefaultIfMissing("upi_vpa", "vsexpense@upi", "UPI VPA address for member payments");
        saveDefaultIfMissing("enable_whatsapp_reminders", "true", "Enable WhatsApp reminder link generator");
        saveDefaultIfMissing("auto_reconciliation", "true", "Auto-reconciliation mode");
    }

    private void saveDefaultIfMissing(String key, String value, String desc) {
        if (!settingRepository.existsById(key)) {
            settingRepository.save(new SystemSetting(key, value, desc));
        }
    }

    @Transactional(readOnly = true)
    public SystemSettingsDto getSettings() {
        List<SystemSetting> all = settingRepository.findAll();
        SystemSettingsDto dto = new SystemSettingsDto();

        for (SystemSetting s : all) {
            switch (s.getSettingKey()) {
                case "currency_symbol" -> dto.setCurrencySymbol(s.getSettingValue());
                case "currency_code" -> dto.setCurrencyCode(s.getSettingValue());
                case "timezone" -> dto.setTimezone(s.getSettingValue());
                case "grace_period_days" -> {
                    try { dto.setGracePeriodDays(Integer.parseInt(s.getSettingValue())); } catch (Exception ignored) {}
                }
                case "receipt_prefix" -> dto.setReceiptPrefix(s.getSettingValue());
                case "upi_vpa" -> dto.setUpiVpa(s.getSettingValue());
                case "enable_whatsapp_reminders" -> dto.setEnableWhatsappReminders(Boolean.parseBoolean(s.getSettingValue()));
                case "auto_reconciliation" -> dto.setAutoReconciliation(Boolean.parseBoolean(s.getSettingValue()));
                default -> dto.getCustomSettings().put(s.getSettingKey(), s.getSettingValue());
            }
        }
        return dto;
    }

    @Transactional
    public SystemSettingsDto updateSettings(SystemSettingsDto dto) {
        saveOrUpdate("currency_symbol", dto.getCurrencySymbol(), "Currency symbol");
        saveOrUpdate("currency_code", dto.getCurrencyCode(), "Currency ISO code");
        saveOrUpdate("timezone", dto.getTimezone(), "Default system timezone");
        saveOrUpdate("grace_period_days", String.valueOf(dto.getGracePeriodDays()), "Grace period in days for overdue bills");
        saveOrUpdate("receipt_prefix", dto.getReceiptPrefix(), "Prefix for generated receipts");
        saveOrUpdate("upi_vpa", dto.getUpiVpa(), "UPI VPA address for member payments");
        saveOrUpdate("enable_whatsapp_reminders", String.valueOf(dto.isEnableWhatsappReminders()), "Enable WhatsApp reminder link generator");
        saveOrUpdate("auto_reconciliation", String.valueOf(dto.isAutoReconciliation()), "Auto-reconciliation mode");

        if (dto.getCustomSettings() != null) {
            for (Map.Entry<String, String> entry : dto.getCustomSettings().entrySet()) {
                saveOrUpdate(entry.getKey(), entry.getValue(), "Custom preference");
            }
        }

        auditLogService.logAction(AuditActionType.UPDATE, "SystemSetting", "GLOBAL",
                "Updated system preferences and advanced parameters", null);

        return getSettings();
    }

    @Transactional(readOnly = true)
    public Map<String, String> getAllSettingsAsMap() {
        return settingRepository.findAll().stream()
                .collect(java.util.stream.Collectors.toMap(SystemSetting::getSettingKey, SystemSetting::getSettingValue, (a, b) -> b));
    }

    private void saveOrUpdate(String key, String value, String desc) {
        SystemSetting setting = settingRepository.findById(key)
                .orElse(new SystemSetting(key, value, desc));
        setting.setSettingValue(value);
        settingRepository.save(setting);
    }
}
