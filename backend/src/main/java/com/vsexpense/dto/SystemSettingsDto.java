package com.vsexpense.dto;

import java.util.HashMap;
import java.util.Map;

public class SystemSettingsDto {
    private String currencySymbol = "₹";
    private String currencyCode = "INR";
    private String timezone = "Asia/Kolkata";
    private int gracePeriodDays = 5;
    private String receiptPrefix = "RCP-";
    private String upiVpa = "vsexpense@upi";
    private boolean enableWhatsappReminders = true;
    private boolean autoReconciliation = true;
    private Map<String, String> customSettings = new HashMap<>();

    public SystemSettingsDto() {}

    public String getCurrencySymbol() { return currencySymbol; }
    public void setCurrencySymbol(String currencySymbol) { this.currencySymbol = currencySymbol; }

    public String getCurrencyCode() { return currencyCode; }
    public void setCurrencyCode(String currencyCode) { this.currencyCode = currencyCode; }

    public String getTimezone() { return timezone; }
    public void setTimezone(String timezone) { this.timezone = timezone; }

    public int getGracePeriodDays() { return gracePeriodDays; }
    public void setGracePeriodDays(int gracePeriodDays) { this.gracePeriodDays = gracePeriodDays; }

    public String getReceiptPrefix() { return receiptPrefix; }
    public void setReceiptPrefix(String receiptPrefix) { this.receiptPrefix = receiptPrefix; }

    public String getUpiVpa() { return upiVpa; }
    public void setUpiVpa(String upiVpa) { this.upiVpa = upiVpa; }

    public boolean isEnableWhatsappReminders() { return enableWhatsappReminders; }
    public void setEnableWhatsappReminders(boolean enableWhatsappReminders) { this.enableWhatsappReminders = enableWhatsappReminders; }

    public boolean isAutoReconciliation() { return autoReconciliation; }
    public void setAutoReconciliation(boolean autoReconciliation) { this.autoReconciliation = autoReconciliation; }

    public Map<String, String> getCustomSettings() { return customSettings; }
    public void setCustomSettings(Map<String, String> customSettings) { this.customSettings = customSettings; }
}
