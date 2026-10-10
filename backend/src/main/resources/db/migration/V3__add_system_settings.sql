-- V3__add_system_settings.sql
CREATE TABLE IF NOT EXISTS system_settings (
    setting_key VARCHAR(100) PRIMARY KEY,
    setting_value TEXT,
    description VARCHAR(255),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Seed default advanced preferences
INSERT INTO system_settings (setting_key, setting_value, description)
VALUES 
    ('currency_symbol', '₹', 'Currency Symbol'),
    ('currency_code', 'INR', 'Currency ISO Code'),
    ('timezone', 'Asia/Kolkata', 'System Standard Timezone'),
    ('grace_period_days', '5', 'Grace period days before bill is marked overdue'),
    ('receipt_prefix', 'RCP-', 'Receipt number prefix'),
    ('upi_vpa', 'vsexpense@upi', 'Default UPI ID for payment QR codes'),
    ('enable_whatsapp_reminders', 'true', 'Enable WhatsApp payment reminder links'),
    ('auto_reconciliation', 'true', 'Auto-reconcile cash and expense accounts')
ON CONFLICT (setting_key) DO NOTHING;
