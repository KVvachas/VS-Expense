package com.vsexpense.dto;

import java.util.ArrayList;
import java.util.List;

public class RecentActivityDto {
    private List<PaymentResponseDto> recentPayments = new ArrayList<>();
    private List<ExpenseResponseDto> recentExpenses = new ArrayList<>();
    private List<BillResponseDto> recentBills = new ArrayList<>();

    public RecentActivityDto() {}

    public List<PaymentResponseDto> getRecentPayments() { return recentPayments; }
    public void setRecentPayments(List<PaymentResponseDto> recentPayments) { this.recentPayments = recentPayments; }

    public List<ExpenseResponseDto> getRecentExpenses() { return recentExpenses; }
    public void setRecentExpenses(List<ExpenseResponseDto> recentExpenses) { this.recentExpenses = recentExpenses; }

    public List<BillResponseDto> getRecentBills() { return recentBills; }
    public void setRecentBills(List<BillResponseDto> recentBills) { this.recentBills = recentBills; }
}
