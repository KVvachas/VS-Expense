-- V1__init_schema.sql
-- VS Expense Manager Schema Initialization - A product of VSFreedomSolutions

CREATE TABLE IF NOT EXISTS admins (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100),
    phone VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS houses (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    address TEXT NOT NULL,
    description TEXT,
    status VARCHAR(20) DEFAULT 'ACTIVE' NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS rooms (
    id BIGSERIAL PRIMARY KEY,
    house_id BIGINT NOT NULL REFERENCES houses(id) ON DELETE RESTRICT,
    room_number VARCHAR(50) NOT NULL,
    capacity INT NOT NULL DEFAULT 1,
    description TEXT,
    status VARCHAR(20) DEFAULT 'ACTIVE' NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT uk_house_room_number UNIQUE (house_id, room_number)
);

CREATE TABLE IF NOT EXISTS members (
    id BIGSERIAL PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(100),
    room_id BIGINT REFERENCES rooms(id) ON DELETE SET NULL,
    joining_date DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'ACTIVE' NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS expense_categories (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    code VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    icon VARCHAR(50) DEFAULT 'Receipt',
    color VARCHAR(20) DEFAULT '#4F46E5',
    is_system_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS bills (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    category_id BIGINT NOT NULL REFERENCES expense_categories(id),
    house_id BIGINT REFERENCES houses(id),
    total_amount NUMERIC(12, 2) NOT NULL,
    billing_month VARCHAR(7) NOT NULL, -- Format: YYYY-MM
    bill_date DATE NOT NULL,
    due_date DATE NOT NULL,
    distribution_method VARCHAR(30) NOT NULL, -- ROOM_WISE, MEMBER_WISE, MIXED
    description TEXT,
    attachment_url TEXT,
    status VARCHAR(20) DEFAULT 'ISSUED' NOT NULL, -- DRAFT, ISSUED, PAID, PARTIALLY_PAID, CANCELLED
    total_members_allocated INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS bill_allocations (
    id BIGSERIAL PRIMARY KEY,
    bill_id BIGINT NOT NULL REFERENCES bills(id) ON DELETE RESTRICT,
    member_id BIGINT NOT NULL REFERENCES members(id) ON DELETE RESTRICT,
    member_name_snapshot VARCHAR(100) NOT NULL,
    room_id_snapshot BIGINT REFERENCES rooms(id),
    room_name_snapshot VARCHAR(50),
    house_name_snapshot VARCHAR(100),
    allocated_amount NUMERIC(12, 2) NOT NULL,
    paid_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    remaining_balance NUMERIC(12, 2) NOT NULL,
    payment_status VARCHAR(20) DEFAULT 'UNPAID' NOT NULL, -- UNPAID, PARTIALLY_PAID, PAID, OVERDUE
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT uk_bill_member UNIQUE (bill_id, member_id)
);

CREATE TABLE IF NOT EXISTS payments (
    id BIGSERIAL PRIMARY KEY,
    bill_allocation_id BIGINT NOT NULL REFERENCES bill_allocations(id) ON DELETE RESTRICT,
    member_id BIGINT NOT NULL REFERENCES members(id) ON DELETE RESTRICT,
    amount_paid NUMERIC(12, 2) NOT NULL,
    payment_date DATE NOT NULL,
    payment_method VARCHAR(30) NOT NULL, -- CASH, UPI, BANK_TRANSFER, OTHER
    transaction_reference VARCHAR(100),
    notes TEXT,
    receipt_number VARCHAR(50) UNIQUE NOT NULL,
    status VARCHAR(20) DEFAULT 'ACTIVE' NOT NULL, -- ACTIVE, REVERSED
    reversal_reason TEXT,
    reversed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS expenses (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    category_id BIGINT NOT NULL REFERENCES expense_categories(id),
    house_id BIGINT REFERENCES houses(id),
    room_id BIGINT REFERENCES rooms(id),
    bill_id BIGINT REFERENCES bills(id) ON DELETE SET NULL,
    amount NUMERIC(12, 2) NOT NULL,
    expense_date DATE NOT NULL,
    payee_vendor VARCHAR(150),
    payment_method VARCHAR(30) NOT NULL, -- CASH, UPI, BANK_TRANSFER, OTHER
    description TEXT,
    receipt_url TEXT,
    is_shared_bill BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGSERIAL PRIMARY KEY,
    action_type VARCHAR(50) NOT NULL,
    entity_name VARCHAR(50) NOT NULL,
    entity_id VARCHAR(50),
    admin_username VARCHAR(50) NOT NULL,
    summary TEXT NOT NULL,
    details TEXT,
    ip_address VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Indexes for performance and reporting
CREATE INDEX idx_rooms_house_id ON rooms(house_id);
CREATE INDEX idx_members_room_id ON members(room_id);
CREATE INDEX idx_bills_billing_month ON bills(billing_month);
CREATE INDEX idx_bills_category_id ON bills(category_id);
CREATE INDEX idx_bills_house_id ON bills(house_id);
CREATE INDEX idx_allocations_bill_id ON bill_allocations(bill_id);
CREATE INDEX idx_allocations_member_id ON bill_allocations(member_id);
CREATE INDEX idx_allocations_status ON bill_allocations(payment_status);
CREATE INDEX idx_payments_allocation_id ON payments(bill_allocation_id);
CREATE INDEX idx_payments_member_id ON payments(member_id);
CREATE INDEX idx_payments_date ON payments(payment_date);
CREATE INDEX idx_expenses_category_id ON expenses(category_id);
CREATE INDEX idx_expenses_house_id ON expenses(house_id);
CREATE INDEX idx_expenses_date ON expenses(expense_date);
CREATE INDEX idx_audit_created ON audit_logs(created_at);
